package com.ourboutique.vendor

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import android.os.PowerManager
import android.os.SystemClock
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.location.LocationManagerCompat
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicReference
import org.json.JSONObject

/**
 * Sends the boutique's position to the server for the length of one trip (to the customer for the
 * visit, or back with the finished order). See shared/contract/trips.ts.
 *
 * Native, and not in the React code, because the trip outlives the screen: the tailor taps Start,
 * opens Google Maps, locks the phone or swipes the app away, and the customer's map has to keep moving
 * through all of it. JavaScript stops in every one of those cases on Android.
 *
 * Android allows this without "Allow all the time" because the service is started while the app is on
 * screen and shows a notification for as long as it runs.
 *
 * It ends when the app says so, when the server answers `active: false` (reached, the order moved on,
 * cancelled) or refuses the trip token (401), and after 6 hours at most. The server's answer works even
 * if the app is never opened again.
 */
class TripTrackingService : Service() {

  private lateinit var fused: FusedLocationProviderClient
  private var worker: HandlerThread? = null
  private var handler: Handler? = null
  private var network: ExecutorService? = null
  private var wakeLock: PowerManager.WakeLock? = null

  private var url = ""
  private var token = ""
  @Volatile private var newestStart = 0

  private val latest = AtomicReference<Location?>()
  private val sending = AtomicBoolean(false)
  private var lastFix: Location? = null
  private var lastOfferAt = 0L
  private var locationOn = true

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    newestStart = startId
    // First, always: Android kills the app if a service started this way does not show its
    // notification, even when all it is about to do is stop.
    if (!goForeground()) {
      finish()
      return START_NOT_STICKY
    }
    if (intent == null || intent.action == ACTION_STOP) {
      finish()
      return START_NOT_STICKY
    }

    val order = intent.getStringExtra(EXTRA_ORDER).orEmpty()
    val target = intent.getStringExtra(EXTRA_URL).orEmpty()
    val key = intent.getStringExtra(EXTRA_TOKEN).orEmpty()
    if (order.isEmpty() || target.isEmpty() || key.isEmpty()) {
      finish()
      return START_NOT_STICKY
    }

    val alreadyRunning = worker != null
    if (!alreadyRunning || key != token) {
      lastFix = null
      latest.set(null)
      lastOfferAt = 0L
    }
    url = target
    token = key
    activeOrder = order
    if (!alreadyRunning) begin()
    handler?.removeCallbacks(timeUp)
    handler?.postDelayed(timeUp, MAX_TRIP_MS)
    wakeLock?.acquire(MAX_TRIP_MS)
    // If Android kills us for memory it brings us back with this same trip.
    return START_REDELIVER_INTENT
  }

  private fun goForeground(): Boolean =
      try {
        val note = notification()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
          startForeground(NOTE_ID, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)
        } else {
          startForeground(NOTE_ID, note)
        }
        true
      } catch (e: Exception) {
        // Location permission missing, or restarted by Android with the app closed. The app
        // starts the trip again the next time it is opened.
        Log.w(TAG, "cannot run in the foreground: ${e.message}")
        false
      }

  @SuppressLint("MissingPermission") // asked for in JS; a refusal lands in the catch
  private fun begin() {
    val thread = HandlerThread("trip-location").also { it.start() }
    worker = thread
    handler = Handler(thread.looper)
    network = Executors.newSingleThreadExecutor()
    wakeLock =
        (getSystemService(Context.POWER_SERVICE) as PowerManager)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ourboutique:trip")
            .apply { setReferenceCounted(false) }

    fused = LocationServices.getFusedLocationProviderClient(this)
    // No minimum distance: standing at a signal must still say "I am here".
    val request =
        LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, INTERVAL_MS)
            .setMinUpdateIntervalMillis(INTERVAL_MS / 2)
            .setWaitForAccurateLocation(false)
            .build()
    try {
      fused.requestLocationUpdates(request, callback, thread.looper)
      // What the phone already knows, if it is fresh, so the customer's map has the boutique at once.
      fused.lastLocation.addOnSuccessListener { loc ->
        if (loc != null && ageMs(loc) < 30_000) handler?.post { if (lastFix == null) take(loc) }
      }
    } catch (e: SecurityException) {
      Log.w(TAG, "location not allowed: ${e.message}")
      finish()
      return
    }
    handler?.postDelayed(heartbeat, HEARTBEAT_CHECK_MS)
  }

  private val timeUp = Runnable { finish() }

  private val callback =
      object : LocationCallback() {
        override fun onLocationResult(result: LocationResult) {
          result.lastLocation?.let { take(it) }
        }
      }

  private fun ageMs(loc: Location) =
      (SystemClock.elapsedRealtimeNanos() - loc.elapsedRealtimeNanos) / 1_000_000

  private fun take(loc: Location) {
    val was = lastFix
    // A rough reading (a cell tower, half a kilometre out) would throw the marker across the map.
    // Skip it while a recent good one stands.
    if (was != null && loc.accuracy > ROUGH_M && loc.accuracy > was.accuracy && ageMs(was) < 30_000) {
      return
    }
    lastFix = loc
    offer(loc)
  }

  /** Newest point wins. One that could not be sent is worthless once there is a newer one. */
  private fun offer(loc: Location) {
    lastOfferAt = SystemClock.elapsedRealtime()
    latest.set(loc)
    if (sending.compareAndSet(false, true)) {
      try {
        network?.execute(::drain) ?: sending.set(false)
      } catch (e: Exception) {
        sending.set(false) // shutting down
      }
    }
  }

  private fun drain() {
    try {
      while (true) {
        val loc = latest.getAndSet(null) ?: break
        if (!post(loc)) break // the next fix is seconds away and tries again
      }
    } finally {
      sending.set(false)
    }
  }

  private fun post(loc: Location): Boolean {
    var conn: HttpURLConnection? = null
    val target = url
    val key = token
    try {
      val body =
          JSONObject()
              .put("lat", loc.latitude)
              .put("lng", loc.longitude)
              .put("accuracy", loc.accuracy.toDouble())
              .toString()
              .toByteArray()
      conn = (URL(target).openConnection() as HttpURLConnection).apply {
        requestMethod = "POST"
        connectTimeout = 8_000
        readTimeout = 8_000
        doOutput = true
        setFixedLengthStreamingMode(body.size)
        setRequestProperty("Content-Type", "application/json")
        setRequestProperty("Authorization", "Bearer $key")
      }
      conn.outputStream.use { it.write(body) }
      val code = conn.responseCode
      // Read to the end, so the connection is kept for the next point.
      val text =
          (if (code < 400) conn.inputStream else conn.errorStream)
              ?.bufferedReader()
              ?.use { it.readText() }
              .orEmpty()
      if (key != token) return code == 200 // a newer trip took over meanwhile
      // 401: the trip token is no longer good (past 6 hours, or the trip is gone). Same as over.
      if (code == 401) {
        Log.i(TAG, "trip token refused")
        finish()
        return false
      }
      if (code == 200 && !isActive(text)) {
        Log.i(TAG, "trip is over")
        finish()
      }
      return code == 200
    } catch (e: Exception) {
      Log.w(TAG, "point not sent: ${e.message}")
      conn?.disconnect()
      return false
    }
  }

  /** The API answers `{ success, data: { active } }`. */
  private fun isActive(text: String): Boolean =
      try {
        val json = JSONObject(text)
        (json.optJSONObject("data") ?: json).optBoolean("active", true)
      } catch (e: Exception) {
        true
      }

  /** Repeats the last point through a quiet spell, and notices Location being switched off. */
  private val heartbeat =
      object : Runnable {
        override fun run() {
          val manager = getSystemService(Context.LOCATION_SERVICE) as LocationManager
          val on = LocationManagerCompat.isLocationEnabled(manager)
          if (on != locationOn) {
            locationOn = on
            (getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager)
                .notify(NOTE_ID, notification())
          }
          val fix = lastFix
          // Not for ever: after a while it is no longer known to be true, and the customer should be
          // told so ("last seen … ago") rather than shown a frozen marker.
          if (on &&
              fix != null &&
              ageMs(fix) < TRUST_FIX_MS &&
              SystemClock.elapsedRealtime() - lastOfferAt > QUIET_MS) {
            offer(fix)
          }
          handler?.postDelayed(this, HEARTBEAT_CHECK_MS)
        }
      }

  private fun notification(): Notification {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel =
          NotificationChannel(CHANNEL, "Trip in progress", NotificationManager.IMPORTANCE_LOW)
      channel.description = "Shown while your live location is shared with the customer"
      channel.setShowBadge(false)
      (getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager)
          .createNotificationChannel(channel)
    }
    val open =
        packageManager.getLaunchIntentForPackage(packageName)?.let {
          PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_IMMUTABLE)
        }
    val text =
        if (locationOn) "The customer can see you on the map. This stops when you tap Reached."
        else "Location is off. Turn it on so the customer can see you."
    return NotificationCompat.Builder(this, CHANNEL)
        .setSmallIcon(R.drawable.ic_trip)
        .setContentTitle("You are on the way")
        .setContentText(text)
        .setStyle(NotificationCompat.BigTextStyle().bigText(text))
        .setContentIntent(open)
        .setOngoing(true)
        .setOnlyAlertOnce(true)
        .setCategory(NotificationCompat.CATEGORY_SERVICE)
        .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
        .build()
  }

  private fun finish() {
    activeOrder = null
    @Suppress("DEPRECATION") stopForeground(true)
    // With the id: if the next trip has been asked for in the meantime, this does nothing and the
    // service carries on with that one.
    stopSelf(newestStart)
  }

  override fun onDestroy() {
    if (::fused.isInitialized) fused.removeLocationUpdates(callback)
    handler?.removeCallbacksAndMessages(null)
    handler = null
    worker?.quitSafely()
    worker = null
    network?.shutdownNow()
    network = null
    wakeLock?.let { if (it.isHeld) it.release() }
    wakeLock = null
    activeOrder = null
    super.onDestroy()
  }

  companion object {
    private const val TAG = "TripTracking"
    private const val CHANNEL = "trip-live-location"
    private const val NOTE_ID = 7301
    private const val ACTION_STOP = "com.ourboutique.vendor.trip.STOP"
    private const val EXTRA_URL = "url"
    private const val EXTRA_TOKEN = "token"
    private const val EXTRA_ORDER = "order_id"

    // Same numbers as shared/contract/trips.ts (TRIP_SEND_MS, TRIP_HEARTBEAT_MS, TRIP_MAX_MS).
    private const val INTERVAL_MS = 4_000L
    private const val HEARTBEAT_CHECK_MS = 4_000L
    private const val QUIET_MS = 11_000L
    private const val TRUST_FIX_MS = 90_000L
    private const val ROUGH_M = 100f
    // A trip somebody forgot to finish must not follow them home.
    private const val MAX_TRIP_MS = 6 * 60 * 60 * 1000L

    /** The order being shared, or null. */
    @Volatile
    var activeOrder: String? = null
      private set

    /** Throws when Android will not allow it, which is when the app is not on screen. */
    fun start(context: Context, url: String, token: String, orderId: String) {
      val intent =
          Intent(context, TripTrackingService::class.java)
              .putExtra(EXTRA_URL, url)
              .putExtra(EXTRA_TOKEN, token)
              .putExtra(EXTRA_ORDER, orderId)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(intent)
      } else {
        context.startService(intent)
      }
    }

    /**
     * A message and not stopService(): stopping a service that was asked to start a moment ago and
     * has not shown its notification yet crashes the app.
     */
    fun stop(context: Context) {
      if (activeOrder == null) return
      try {
        context.startService(
            Intent(context, TripTrackingService::class.java).setAction(ACTION_STOP))
      } catch (e: Exception) {
        context.stopService(Intent(context, TripTrackingService::class.java))
      }
    }
  }
}
