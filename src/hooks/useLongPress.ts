import { useCallback, useEffect, useMemo, useRef } from 'react';

const MOVE_TOLERANCE_PX = 10;

/**
 * Calls `onLongPress` when the pointer is held still for `ms` milliseconds.
 * Moving (scrolling) cancels it. Spread the returned handlers on an element.
 */
export function useLongPress(onLongPress: () => void, ms = 1000) {
  const timer = useRef<number | undefined>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const callback = useRef(onLongPress);
  callback.current = onLongPress;

  const cancel = useCallback(() => window.clearTimeout(timer.current), []);
  useEffect(() => cancel, [cancel]);

  return useMemo(
    () => ({
      onPointerDown: (e: React.PointerEvent) => {
        start.current = { x: e.clientX, y: e.clientY };
        cancel();
        timer.current = window.setTimeout(() => callback.current(), ms);
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (
          Math.abs(e.clientX - start.current.x) > MOVE_TOLERANCE_PX ||
          Math.abs(e.clientY - start.current.y) > MOVE_TOLERANCE_PX
        ) {
          cancel();
        }
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
    }),
    [cancel, ms],
  );
}
