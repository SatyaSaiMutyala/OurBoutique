import { Platform } from 'react-native';

/**
 * The API server (backend/).
 * - Debug builds: this Mac (the Android emulator reaches it at 10.0.2.2). A real phone on the same
 *   Wi-Fi needs the Mac's address instead (e.g. http://192.168.1.20:5000/api).
 * - Release builds: the live server, HTTPS only (release builds refuse plain http on Android and iOS).
 *   Change RELEASE_API_URL when the server's address is known (Phase 11).
 */
const RELEASE_API_URL = 'https://api.mystyleboutique.in/api';
const DEV_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

export const env = {
  apiBaseUrl: __DEV__ ? DEV_API_URL : RELEASE_API_URL,
};
