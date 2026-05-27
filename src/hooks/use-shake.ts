import { useEffect, useRef } from 'react';
import { Accelerometer } from 'expo-sensors';
import { SHAKE_THRESHOLD } from '@/theme/tokens';

interface UseShakeOptions {
  /** g threshold above gravity baseline. Higher = harder shake required. */
  threshold?: number;
  /** Min ms between consecutive shake fires. */
  cooldownMs?: number;
  /** When false the listener is detached entirely (sensor off). */
  enabled?: boolean;
  /** Accelerometer poll interval (ms). 100 is the standard "smooth" default. */
  intervalMs?: number;
}

/**
 * Fires `onShake` when the device experiences a net acceleration above the
 * threshold. Cleans up the listener on unmount and supports a cooldown so a
 * single physical shake doesn't fire dozens of times.
 */
export function useShake(onShake: () => void, options: UseShakeOptions = {}) {
  const { threshold = SHAKE_THRESHOLD, cooldownMs = 900, enabled = true, intervalMs = 100 } = options;
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;
  const lastFiredAt = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    Accelerometer.setUpdateInterval(intervalMs);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const delta = Math.abs(magnitude - 1);
      if (delta > threshold) {
        const now = Date.now();
        if (now - lastFiredAt.current >= cooldownMs) {
          lastFiredAt.current = now;
          onShakeRef.current();
        }
      }
    });
    return () => sub.remove();
  }, [enabled, threshold, cooldownMs, intervalMs]);
}
