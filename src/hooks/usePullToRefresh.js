import { useState, useRef, useCallback } from "react";

const THRESHOLD = 64;
const MAX_PULL = 100;

export function usePullToRefresh(onRefresh) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);

  const onTouchStart = useCallback((e) => {
    startY.current = window.scrollY <= 0 ? e.touches[0].clientY : null;
  }, []);

  const onTouchMove = useCallback(
    (e) => {
      if (startY.current === null || refreshing) return;
      const diff = e.touches[0].clientY - startY.current;
      if (diff > 0 && window.scrollY <= 0) {
        setPullDistance(Math.min(diff * 0.5, MAX_PULL));
      }
    },
    [refreshing]
  );

  const onTouchEnd = useCallback(async () => {
    if (startY.current === null) return;
    startY.current = null;

    if (pullDistance >= THRESHOLD && !refreshing) {
      setRefreshing(true);
      await onRefresh?.();
      setTimeout(() => {
        setRefreshing(false);
        setPullDistance(0);
      }, 600);
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, refreshing, onRefresh]);

  return { pullDistance, refreshing, handlers: { onTouchStart, onTouchMove, onTouchEnd } };
}
