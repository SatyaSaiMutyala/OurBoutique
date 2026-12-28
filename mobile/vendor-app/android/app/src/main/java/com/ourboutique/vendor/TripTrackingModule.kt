package com.ourboutique.vendor

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.LocationManager
import android.os.PowerManager
import android.provider.Settings
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

/** The switch in JavaScript for [TripTrackingService]. See src/services/trip/tripTracking.ts. */
class TripTrackingModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {

  override fun getName() = "TripTracking"

  @ReactMethod
  fun start(url: String, token: String, orderId: String, promise: Promise) {
    val allowed =
        ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED
    if (!allowed) {
      promise.reject("permission", "Location is not allowed")
      return
    }
    try {
      TripTrackingService.start(context, url, token, orderId)
      val location = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
      val power = context.getSystemService(Context.POWER_SERVICE) as PowerManager
      promise.resolve(
          Arguments.createMap().apply {
            putBoolean("locationOn", LocationManagerCompat.isLocationEnabled(location))
            putBoolean(
                "batteryRestricted", !power.isIgnoringBatteryOptimizations(context.packageName))
          })
    } catch (e: Exception) {
      promise.reject("start", e.message, e)
    }
  }

  @ReactMethod
  fun stop() {
    TripTrackingService.stop(context)
  }

  /** The phone's own list of apps it may put to sleep. Opening it needs no permission. */
  @ReactMethod
  fun openBatterySettings() {
    try {
      context.startActivity(
          Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
              .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (e: Exception) {
      // Not on this phone. Nothing else to offer.
    }
  }
}

class TripTrackingPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
      listOf(TripTrackingModule(context))

  override fun createViewManagers(
      context: ReactApplicationContext
  ): List<ViewManager<*, *>> = emptyList()
}
