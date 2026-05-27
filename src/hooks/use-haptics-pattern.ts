import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';

export type HapticsPattern = 'tap' | 'tick' | 'land' | 'win' | 'veto' | 'detent';

/** Reusable haptic patterns so the whole app speaks the same tactile language. */
export function useHapticsPattern() {
  return useCallback(async (pattern: HapticsPattern) => {
    try {
      switch (pattern) {
        case 'tap':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'tick':
          await Haptics.selectionAsync();
          break;
        case 'detent':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'land':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'win':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'veto':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        default:
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      // Haptics are best-effort; never throw.
    }
  }, []);
}
