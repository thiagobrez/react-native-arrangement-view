import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import {
  arrange,
  type ArrangeOptions,
  type Geometry,
} from './harness/arrange.ts';
import {
  createLayoutStore,
  describeLayout,
  LayoutContext,
  useArrangementLayout,
  useLayoutStore,
  usePanesChange,
} from '../src/layout.ts';
import type { ArrangementLayout } from '../src/types.ts';

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const window = (width: number, height: number): Geometry => ({
  width,
  height,
  window: { width, height },
});
const inner = window(850, 880);
const coverPortrait = window(440, 960);
const phone = window(400, 700);
const book: Geometry = {
  ...inner,
  fold: {
    x: inner.width / 2,
    y: 0,
    width: 0,
    height: inner.height,
    orientation: 'vertical',
    separating: true,
    halfOpened: true,
  },
};
const split = { arrangement: 'split', axes: 'both' } as const;
const overlay = { arrangement: 'overlay', axes: 'both' } as const;

test('the layout says whether the secondary pane shows, along which axis, and whether the panes overlap', () => {
  const cases: [Geometry, ArrangeOptions, ArrangementLayout][] = [
    [
      inner,
      split,
      { secondaryVisible: true, axis: 'horizontal', isOverlapping: false },
    ],
    [
      coverPortrait,
      split,
      { secondaryVisible: true, axis: 'vertical', isOverlapping: false },
    ],
    [
      phone,
      split,
      { secondaryVisible: false, axis: null, isOverlapping: false },
    ],
    [
      inner,
      overlay,
      { secondaryVisible: true, axis: null, isOverlapping: true },
    ],
    [
      book,
      overlay,
      { secondaryVisible: true, axis: 'horizontal', isOverlapping: false },
    ],
    [
      book,
      split,
      { secondaryVisible: true, axis: 'horizontal', isOverlapping: false },
    ],
    [
      inner,
      { ...split, primaryEdge: 'trailing' },
      { secondaryVisible: true, axis: 'horizontal', isOverlapping: false },
    ],
  ];
  for (const [geometry, options, layout] of cases) {
    assert.deepEqual(describeLayout(arrange(geometry, options)), layout);
  }
});

test('the store starts unknown and notifies only when the layout changes', () => {
  const store = createLayoutStore();
  assert.equal(store.getSnapshot(), null);
  let notifications = 0;
  store.subscribe(() => notifications++);
  store.update({
    secondaryVisible: true,
    axis: 'horizontal',
    isOverlapping: false,
  });
  store.update({
    secondaryVisible: true,
    axis: 'horizontal',
    isOverlapping: false,
  });
  assert.equal(notifications, 1);
  store.update({ secondaryVisible: false, axis: null, isOverlapping: false });
  assert.equal(notifications, 2);
});

test('the hook and the arrangement callback receive each known layout', async () => {
  const fromPane: (ArrangementLayout | null)[] = [];
  const fromHook: ArrangementLayout[] = [];
  const fromProp: ArrangementLayout[] = [];
  let store!: ReturnType<typeof createLayoutStore>;
  function Pane() {
    fromPane.push(useArrangementLayout((layout) => fromHook.push(layout)));
    return null;
  }
  function Arrangement() {
    store = useLayoutStore((layout) => fromProp.push(layout));
    return createElement(LayoutContext, { value: store }, createElement(Pane));
  }
  let root!: ReactTestRenderer;
  await act(() => {
    root = create(createElement(Arrangement));
  });
  const side = {
    secondaryVisible: true,
    axis: 'horizontal',
    isOverlapping: false,
  } as const;
  await act(() => store.update(side));
  await act(() =>
    store.update({ secondaryVisible: false, axis: null, isOverlapping: false })
  );
  assert.deepEqual(fromPane, [
    null,
    side,
    { secondaryVisible: false, axis: null, isOverlapping: false },
  ]);
  assert.deepEqual(fromHook, fromPane.slice(1));
  assert.deepEqual(fromProp, fromPane.slice(1));
  await act(() => root.unmount());
});

test("the native view's report of the panes becomes the layout they show", async () => {
  const store = createLayoutStore();
  let onPanesChange!: ReturnType<typeof usePanesChange>;
  function Arrangement() {
    onPanesChange = usePanesChange(store);
    return null;
  }
  let root!: ReactTestRenderer;
  await act(() => {
    root = create(createElement(Arrangement));
  });
  const report = (
    primary: { x: number; y: number; width: number; height: number },
    secondary: typeof primary | null
  ) =>
    onPanesChange({
      nativeEvent: {
        primary,
        secondary: secondary ?? { x: 0, y: 0, width: 0, height: 0 },
        secondaryVisible: secondary !== null,
      },
    } as Parameters<typeof onPanesChange>[0]);
  report(
    { x: 0, y: 0, width: 413, height: 880 },
    { x: 437, y: 0, width: 413, height: 880 }
  );
  assert.deepEqual(store.getSnapshot(), {
    secondaryVisible: true,
    axis: 'horizontal',
    isOverlapping: false,
  });
  report({ x: 0, y: 0, width: 850, height: 880 }, null);
  assert.deepEqual(store.getSnapshot(), {
    secondaryVisible: false,
    axis: null,
    isOverlapping: false,
  });
  await act(() => root.unmount());
});

test('the arrangement callback receives a layout the native view reported before it subscribed', async () => {
  const fromProp: ArrangementLayout[] = [];
  const side = {
    secondaryVisible: true,
    axis: 'horizontal',
    isOverlapping: false,
  } as const;
  function Arrangement() {
    const store = useLayoutStore((layout) => fromProp.push(layout));
    if (!store.getSnapshot()) store.update(side);
    return null;
  }
  let root!: ReactTestRenderer;
  await act(() => {
    root = create(createElement(Arrangement));
  });
  assert.deepEqual(fromProp, [side]);
  await act(() => root.unmount());
});
