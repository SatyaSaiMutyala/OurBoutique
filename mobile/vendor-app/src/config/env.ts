import { Platform } from 'react-native';

// Android emulator reaches the host machine via 10.0.2.2
export const env = {
  apiBaseUrl: Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api',
};
