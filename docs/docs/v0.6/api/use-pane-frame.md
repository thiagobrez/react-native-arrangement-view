---
description: usePaneFrame tells a React Native component where its ArrangementView pane sits and how large it is, so content such as a card deck or a grid can size itself to the pane instead of the window.
---

# usePaneFrame

A hook that returns where the pane the component renders in sits, and how large it is, relative to its [`ArrangementView`](./arrangement-view). It subscribes the component to the pane's moves and resizes.

Use it for content that sizes itself from the space it has, such as a card that takes most of the screen's width, or a grid whose column count follows its width. In a pane, the window's size is the wrong measure: on an open iPhone Duo, a pane is about half the window.

```tsx
import { useWindowDimensions } from 'react-native';
import { usePaneFrame } from 'react-native-arrangement-view';

function Deck() {
  const window = useWindowDimensions();
  const pane = usePaneFrame();
  const width = pane?.width ?? window.width;

  return <Card width={width - 48} />;
}
```

The frame comes from the same report as [`useArrangementLayout`](./use-arrangement-layout), so it is known as soon as the panes are first laid out, before a view in the pane reports its own `onLayout`.

## PaneFrame

```ts
type PaneFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};
```

Values are in points on iOS and dp on Android, relative to the `ArrangementView`'s box. The object keeps its identity until the pane moves or resizes, so it works as a `useMemo` dependency or as a prop of a `memo` component.

The hook returns `null`:

- Outside a pane, so a component used both inside and outside an arrangement can call it.
- Until the panes are first laid out.
- While the pane is off screen, as a secondary pane that a `split` arrangement hides.

A pane whose frame changes while the arrangement's [`ArrangementLayout`](./use-arrangement-layout#arrangementlayout) stays the same, as when the window resizes, renders the components that read its frame again. It does not call `onArrangementLayoutChange`.

The frame is the whole pane. What the system draws over part of it, such as the iPhone Duo's sensor housing or the column its toolbar floats in, is in the safe area that [`SystemLayoutObserver`](./system-layout-observer) reports for a view in the pane.
