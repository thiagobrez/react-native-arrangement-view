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
import type { ArrangementLayout, ArrangementLayoutHandler } from './types';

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

export function createLayoutStore() {
  let current: ArrangementLayout | null = null;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => current,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(next: ArrangementLayout | null) {
      if (
        next?.secondaryVisible === current?.secondaryVisible &&
        next?.axis === current?.axis &&
        next?.isOverlapping === current?.isOverlapping
      )
        return;
      current = next;
      listeners.forEach((listener) => listener());
    },
  };
}
export const LayoutContext = createContext<ReturnType<
  typeof createLayoutStore
> | null>(null);

export function usePanesChange(
  store: ReturnType<typeof createLayoutStore>
): NonNullable<NativeProps['onPanesChange']> {
  return useCallback<NonNullable<NativeProps['onPanesChange']>>(
    ({ nativeEvent: { primary, secondary, secondaryVisible } }) =>
      store.update(
        describeLayout({
          primary: frame(primary),
          secondary: secondaryVisible ? frame(secondary) : null,
        })
      ),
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
    const report = () => {
      const layout = store.getSnapshot();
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
