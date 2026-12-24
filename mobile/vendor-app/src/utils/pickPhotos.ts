import { launchCamera, launchImageLibrary, type CameraOptions, type ImagePickerResponse } from 'react-native-image-picker';

export type PickResult = { uris: string[]; error?: string };

const PHOTO: CameraOptions = { mediaType: 'photo', maxWidth: 1600, maxHeight: 1600, quality: 0.8 };

const toResult = (r: ImagePickerResponse, failed: string): PickResult => {
  if (r.errorCode === 'camera_unavailable') return { uris: [], error: 'No camera on this phone · choose from gallery' };
  if (r.errorCode === 'permission') return { uris: [], error: 'Allow camera access in your phone settings to take photos' };
  if (r.errorCode) return { uris: [], error: r.errorMessage || failed };
  return { uris: (r.assets ?? []).flatMap(a => (a.uri ? [a.uri] : [])) };
};

/**
 * Opens the phone's photo picker (iOS PHPicker / Android Photo Picker — no permission prompt on either).
 * Cancelling returns no photos and no error; a failure returns a message for the snackbar.
 */
export async function pickPhotos(limit = 1): Promise<PickResult> {
  const failed = 'Could not open your photos';
  try {
    const result = toResult(await launchImageLibrary({ ...PHOTO, selectionLimit: limit }), failed);
    // Older Android pickers ignore the limit.
    return { ...result, uris: result.uris.slice(0, limit) };
  } catch {
    return { uris: [], error: failed };
  }
}

/** Opens the camera for one photo (same result rules as `pickPhotos`). */
export async function takePhoto(): Promise<PickResult> {
  const failed = 'Could not open the camera';
  try {
    return toResult(await launchCamera(PHOTO), failed);
  } catch {
    return { uris: [], error: failed };
  }
}
