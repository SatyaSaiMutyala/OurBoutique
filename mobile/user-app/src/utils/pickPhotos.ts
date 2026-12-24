import { launchImageLibrary } from 'react-native-image-picker';

export type PickResult = { uris: string[]; error?: string };

/**
 * Opens the phone's photo picker (iOS PHPicker / Android Photo Picker — no permission prompt on either).
 * Cancelling returns no photos and no error; a failure returns a message for the snackbar.
 */
export async function pickPhotos(limit = 1): Promise<PickResult> {
  try {
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: limit, maxWidth: 1600, maxHeight: 1600, quality: 0.8 });
    if (result.errorCode) return { uris: [], error: result.errorMessage || 'Could not open your photos' };
    return { uris: (result.assets ?? []).flatMap(a => (a.uri ? [a.uri] : [])) };
  } catch {
    return { uris: [], error: 'Could not open your photos' };
  }
}
