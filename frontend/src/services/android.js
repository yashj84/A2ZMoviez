import { Capacitor, registerPlugin } from '@capacitor/core';
export const nativeAndroid = Capacitor.getPlatform() === 'android';
export const android = registerPlugin('MovieApp');
