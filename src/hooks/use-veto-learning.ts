import { useCallback, useEffect, useState } from 'react';
import { getVetoWeights, recordVeto } from '@/services/storage';
import { VetoReason } from '@/types';

export function useVetoLearning() {
  const [weights, setWeights] = useState<Map<string, number>>(new Map());

  const refresh = useCallback(async () => {
    const w = await getVetoWeights();
    setWeights(w);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const veto = useCallback(
    async (placeId: string, reason: VetoReason) => {
      await recordVeto(placeId, reason);
      await refresh();
    },
    [refresh]
  );

  return { weights, veto, refresh };
}
