/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './src/app/App';
import { name as appName } from './app.json';
import { handleBackgroundPushes } from './src/services/push';

// Pushes that arrive while the app is closed (the phone shows them; tapping one opens its order).
handleBackgroundPushes();

AppRegistry.registerComponent(appName, () => App);
