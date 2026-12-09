/** Device sizes the UI is verified against (points). */
export const DEVICES = {
  smallPhone: { width: 320, height: 568 }, // iPhone SE (1st gen) / small Android
  phone: { width: 390, height: 844 }, // design frame — iPhone 14/15
  tablet: { width: 820, height: 1180 }, // iPad Air portrait
  largeTablet: { width: 1366, height: 1024 }, // iPad Pro 12.9" landscape
} as const;

export type DeviceName = keyof typeof DEVICES;

let current: { width: number; height: number } = DEVICES.phone;

export const setDevice = (name: DeviceName) => {
  current = DEVICES[name];
};

export const getDevice = () => current;
