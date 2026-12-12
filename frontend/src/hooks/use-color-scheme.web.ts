import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

const subscribe = (onChange: () => void) =>
  Appearance.addChangeListener(onChange).remove;
const getSnapshot = () => Appearance.getColorScheme() ?? 'light';
const getServerSnapshot = () => 'light';

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
export function useColorScheme() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
