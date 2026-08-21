import { useCallback, useRef } from "react";

export interface UseInfinityLoadOptions {
  enabled?: boolean;
  onReachEnd?: () => unknown;
}

// RN has no IntersectionObserver — same call signature as admin/src/hooks/useInfinityLoad.js
// (`useInfinityLoad({ enabled, onReachEnd })`) but returns FlatList-compatible props
// (`onEndReached` + `onEndReachedThreshold`) instead of a DOM ref.
export const useInfinityLoad = ({ enabled = true, onReachEnd }: UseInfinityLoadOptions) => {
  const firedRef = useRef(false);

  const onEndReached = useCallback(() => {
    if (!enabled || typeof onReachEnd !== "function") return;
    if (firedRef.current) return;
    firedRef.current = true;
    Promise.resolve(onReachEnd()).finally(() => {
      firedRef.current = false;
    });
  }, [enabled, onReachEnd]);

  return { onEndReached, onEndReachedThreshold: 0.4 };
};

export default useInfinityLoad;
