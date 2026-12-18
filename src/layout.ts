import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { NativeProps, NativeRect } from './ArrangementViewNativeComponent';
import type {
  ArrangementLayout,
  ArrangementLayoutHandler,
  PaneFrame,
} from './types';

export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PaneFrames {
  primary: Frame;
  secondary: Frame | null;
}

export function describeLayout({
  primary,
  secondary,
}: PaneFrames): ArrangementLayout {
  if (!secondary)
    return { secondaryVisible: false, axis: null, isOverlapping: false };
  const overlap = (
    start: number,
    size: number,
    start2: number,
    size2: number
  ) => Math.min(start + size, start2 + size2) - Math.max(start, start2) > 0;
  const columns = overlap(
    primary.left,
    primary.width,
    secondary.left,
    secondary.width
  );
  const rows = overlap(
    primary.top,
    primary.height,
    secondary.top,
    secondary.height
  );
  if (columns && rows)
    return { secondaryVisible: true, axis: null, isOverlapping: true };
  return {
    secondaryVisible: true,
    axis: columns ? 'vertical' : 'horizontal',
    isOverlapping: false,
  };
}

export type Pane = 'primary' | 'secondary';

export function createLayoutStore() {
  let current: ArrangementLayout | null = null;
  const frames: Record<Pane, PaneFrame | null> = {
    primary: null,
    secondary: null,
  };
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  return {
    getSnapshot: () => current,
    getFrame: (pane: Pane) => frames[pane],
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(next: ArrangementLayout | null) {
      if (sameLayout(next, current)) return;
      current = next;
      notify();
    },
    updateFrames(next: PaneFrames) {
      const primary = keepFrame(frames.primary, next.primary);
      const secondary = next.secondary
        ? keepFrame(frames.secondary, next.secondary)
        : null;
      const moved =
        primary !== frames.primary || secondary !== frames.secondary;
      frames.primary = primary;
      frames.secondary = secondary;
      const layout = describeLayout(next);
      if (!sameLayout(layout, current)) current = layout;
      else if (!moved) return;
      notify();
    },
  };
}

function sameLayout(a: ArrangementLayout | null, b: ArrangementLayout | null) {
  return (
    a?.secondaryVisible === b?.secondaryVisible &&
    a?.axis === b?.axis &&
    a?.isOverlapping === b?.isOverlapping
  );
}

function keepFrame(before: PaneFrame | null, next: Frame): PaneFrame {
  return before?.x === next.left &&
    before.y === next.top &&
    before.width === next.width &&
    before.height === next.height
    ? before
    : { x: next.left, y: next.top, width: next.width, height: next.height };
}
export const LayoutContext = createContext<ReturnType<
  typeof createLayoutStore
> | null>(null);
export const PaneContext = createContext<Pane | null>(null);

export function usePanesChange(store: ReturnType<typeof createLayoutStore>) {
  return useCallback<NonNullable<NativeProps['onPanesChange']>>(
    ({ nativeEvent: { primary, secondary, secondaryVisible } }) =>
      store.updateFrames({
        primary: frame(primary),
        secondary: secondaryVisible ? frame(secondary) : null,
      }),
    [store]
  );
}

const frame = ({ x, y, width, height }: NativeRect): Frame => ({
  left: x,
  top: y,
  width,
  height,
});

export function useLayoutStore(onChange?: ArrangementLayoutHandler) {
  const [store] = useState(createLayoutStore);
  const callback = useLatest(onChange);
  useEffect(() => {
    let reported: ArrangementLayout | null = null;
    const report = () => {
      const layout = store.getSnapshot();
      if (layout === reported) return;
      reported = layout;
      if (layout) callback.current?.(layout);
    };
    const unsubscribe = store.subscribe(report);
    report();
    return unsubscribe;
  }, [store, callback]);
  return store;
}

function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
}

/**
 * The nearest ArrangementView's layout: whether its secondary pane is on
 * screen, and how the panes are placed. Null until the panes are first laid
 * out. Call inside either pane's component.
 */
export function useArrangementLayout(
  onChange?: ArrangementLayoutHandler
): ArrangementLayout | null {
  const store = useContext(LayoutContext);
  if (!store)
    throw new Error(
      'useArrangementLayout must be used inside an ArrangementView pane.'
    );
  const callback = useLatest(onChange);
  const layout = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot
  );
  useEffect(() => {
    if (layout) callback.current?.(layout);
  }, [layout, callback]);
  return layout;
}

/**
 * Where the pane this component renders in sits, in points on iOS and dp on
 * Android, relative to its ArrangementView. The object keeps its identity until
 * the pane moves or resizes. Null until the panes are first laid out, while the
 * pane is off screen, as a secondary pane that the arrangement hides, and
 * outside a pane, so a component used both inside and outside panes can call it.
 */
export function usePaneFrame(): PaneFrame | null {
  const store = useContext(LayoutContext);
  const pane = useContext(PaneContext);
  const read = () => (store && pane ? store.getFrame(pane) : null);
  return useSyncExternalStore(
    store?.subscribe ?? subscribeToNothing,
    read,
    read
  );
}

const subscribeToNothing = () => () => {};
