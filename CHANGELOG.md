# react-native-arrangement-view

## 0.6.0

### Minor Changes

- [#64](https://github.com/thiagobrez/react-native-arrangement-view/pull/64) [`100432a`](https://github.com/thiagobrez/react-native-arrangement-view/commit/100432a2fd4bfbae5ee2a9ae59d26faf3b6b2877) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Adds the Android-only `foldThreshold` to `SystemLayoutObserver`, which sets a fold's `state` from the hinge angle instead of WindowManager's posture.

- [#67](https://github.com/thiagobrez/react-native-arrangement-view/pull/67) [`1cf354e`](https://github.com/thiagobrez/react-native-arrangement-view/commit/1cf354e8d02e95ff923cff96f21ec35ec54c1fb8) Thanks [@thiagobrez](https://github.com/thiagobrez)! - `useHingeChange` and `useHingeSelector` return `null` until the platform first reports the hinge, and the iOS class `HingeWindows` lets native code act when a window is found to have a hinge.

- [#73](https://github.com/thiagobrez/react-native-arrangement-view/pull/73) [`7391bd9`](https://github.com/thiagobrez/react-native-arrangement-view/commit/7391bd9fedfb3adae7e7dd6f6e74428b9322b02a) Thanks [@thiagobrez](https://github.com/thiagobrez)! - iOS apps on React Native 0.88 or later can link the library with Swift Package Manager as well as CocoaPods.

- [#63](https://github.com/thiagobrez/react-native-arrangement-view/pull/63) [`d33d299`](https://github.com/thiagobrez/react-native-arrangement-view/commit/d33d299879bd867d9e55fa82541fe685707464aa) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Adds `SystemLayoutObserver` and `useSystemLayout`, which report the folds, cutouts and safe area that the system reserves in a view.

### Patch Changes

- [#53](https://github.com/thiagobrez/react-native-arrangement-view/pull/53) [`42e1a95`](https://github.com/thiagobrez/react-native-arrangement-view/commit/42e1a9589d7a0bd697da3da4eb881c7b02cea530) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Android's native view code is reorganized. `HingeTracker` now owns the window layout listener that `ArrangementView` and `HingeObserver` each set up before, and `ArrangementView` measures from one content box. Pane layout and hinge events are unchanged.

- [#79](https://github.com/thiagobrez/react-native-arrangement-view/pull/79) [`b051753`](https://github.com/thiagobrez/react-native-arrangement-view/commit/b051753d597b9dc408e8241dbaa4c6d57224b899) Thanks [@thiagobrez](https://github.com/thiagobrez)! - `onArrangementLayoutChange` is called with the first layout even when the native view reports it before the callback's effect subscribes. Before, an arrangement that the native view laid out that quickly never told the callback, and a screen that kept the layout in state stayed on its initial value until the layout changed again.

- [#44](https://github.com/thiagobrez/react-native-arrangement-view/pull/44) [`a1eb0fa`](https://github.com/thiagobrez/react-native-arrangement-view/commit/a1eb0fae25a808de04d742cc3339dc23caf18748) Thanks [@thiagobrez](https://github.com/thiagobrez)! - On Android, a hinge closer to the arrangement's edge than half of `hingeGap` is ignored, as iOS ignores one less than 20 pt inside. Before, the pane on that side was squeezed to 0 dp, hiding the primary pane, or with `axes: 'vertical'` the whole arrangement.

- [#49](https://github.com/thiagobrez/react-native-arrangement-view/pull/49) [`83bc36b`](https://github.com/thiagobrez/react-native-arrangement-view/commit/83bc36bb8f86390cab087a75109fc61629a94b2b) Thanks [@thiagobrez](https://github.com/thiagobrez)! - On iOS, `HingeObserver` no longer holds a hinge that arrives before React Native gives the view its event handler. It drops that hinge, as `ArrangementView` already does. React Native gives the view its handler before the view joins a window, and iOS reports the hinge only to a view in a window, so apps see the same hinges as before.

- [#50](https://github.com/thiagobrez/react-native-arrangement-view/pull/50) [`f2bd60d`](https://github.com/thiagobrez/react-native-arrangement-view/commit/f2bd60d88cf9c3789e29815ef096d4e8c0bb3026) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Editor hovers for `ArrangementView` and `HingeObserver` now describe what each component does, including on web. `ArrangementView` is typed to return an element instead of `never`.

## 0.5.0

### Minor Changes

- [#54](https://github.com/thiagobrez/react-native-arrangement-view/pull/54) [`cb90324`](https://github.com/thiagobrez/react-native-arrangement-view/commit/cb90324ed2a53345c8320f5359126468ef6dce12) Thanks [@thiagobrez](https://github.com/thiagobrez)! - On Android, `ArrangementView` now places its panes in React Native's native shadow tree instead of in JavaScript. Folding, unfolding, resizing or moving the arrangement no longer renders it, and the panes move without waiting for the JavaScript thread.

- [#38](https://github.com/thiagobrez/react-native-arrangement-view/pull/38) [`173f611`](https://github.com/thiagobrez/react-native-arrangement-view/commit/173f611f122b29f6b1877ba1c93e2e2220ac42d0) Thanks [@thiagobrez](https://github.com/thiagobrez)! - `primaryEdge` also takes `top` or `bottom`, or a horizontal and a vertical side in that order, such as `['trailing', 'top']`, to put an overlay's primary pane above or below the hinge when the panes are stacked, as in tabletop posture.

- [#42](https://github.com/thiagobrez/react-native-arrangement-view/pull/42) [`1645975`](https://github.com/thiagobrez/react-native-arrangement-view/commit/1645975a672f77e6ddde6e3fed6290cbf2cc1ab3) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Remove `ArrangementView`'s `observeHinge` prop. Observing the hinge was always cheap, since both platforms report only changes, and the prop never affected layout: turning it off only made `useHingeChange` and `useHingeSelector` inside the arrangement report no hinge on a device that has one. Delete the prop where you set it.

### Patch Changes

- [#40](https://github.com/thiagobrez/react-native-arrangement-view/pull/40) [`0267aea`](https://github.com/thiagobrez/react-native-arrangement-view/commit/0267aea7bcc825178b3640fe856233a55022573a) Thanks [@thiagobrez](https://github.com/thiagobrez)! - On iOS, `ArrangementView` and `HingeObserver` no longer send JavaScript the same hinge again each time the system repeats it as a fold settles.

- [#37](https://github.com/thiagobrez/react-native-arrangement-view/pull/37) [`12f38cd`](https://github.com/thiagobrez/react-native-arrangement-view/commit/12f38cdf45e2e1910032b58b3fe7d904d14ef67a) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Check for the iOS 27.1 SDK when compiling instead of during `pod install`, so switching Xcode after installing pods no longer builds the wrong arrangement.

## 0.4.0

### Minor Changes

- [#16](https://github.com/thiagobrez/react-native-arrangement-view/pull/16) [`8b20d02`](https://github.com/thiagobrez/react-native-arrangement-view/commit/8b20d02de7c9f264f93582a3115c4adcbcb99946) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Add `isOverlapping` to `ArrangementLayout`, true while both panes are on screen with the primary in front, as in overlay when no hinge separates them.

- [#12](https://github.com/thiagobrez/react-native-arrangement-view/pull/12) [`91bdedd`](https://github.com/thiagobrez/react-native-arrangement-view/commit/91bdedd212545cd5d04da0f6f44bc315a797eb63) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Add `HingeObserver`, so `useHingeChange` works outside an `ArrangementView`. A view that leaves the window, such as a screen under a pushed one, now keeps its last hinge state instead of reporting it unavailable.

- [#12](https://github.com/thiagobrez/react-native-arrangement-view/pull/12) [`f61f958`](https://github.com/thiagobrez/react-native-arrangement-view/commit/f61f958497b17b4304740db037ad97e69d4ad965) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Add `useHingeSelector`, which observes one value derived from the hinge and renders again only when that value changes.

## 0.3.0

### Minor Changes

- [#10](https://github.com/thiagobrez/react-native-arrangement-view/pull/10) [`e9b6bb5`](https://github.com/thiagobrez/react-native-arrangement-view/commit/e9b6bb5dbb9c37c0a8f97a342119855330e2f3c5) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Add `useArrangementLayout` and `onArrangementLayoutChange` to tell whether the secondary pane is on screen, and how the panes are placed.

- [#10](https://github.com/thiagobrez/react-native-arrangement-view/pull/10) [`53a8873`](https://github.com/thiagobrez/react-native-arrangement-view/commit/53a887311485b6e5575c0c62da3ff7ac2ba6ef81) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Add `primaryEdge` to put the primary pane on the leading or trailing side when the panes are side by side.

### Patch Changes

- [#10](https://github.com/thiagobrez/react-native-arrangement-view/pull/10) [`cde6c68`](https://github.com/thiagobrez/react-native-arrangement-view/commit/cde6c680ae1a2b8aff43f3b496a2100d5962d292) Thanks [@thiagobrez](https://github.com/thiagobrez)! - On iOS, lay out a pane's content in the same pass SwiftUI resizes the pane, so unfolding no longer shows the content at its old size first.

## 0.2.0

### Minor Changes

- [#2](https://github.com/thiagobrez/react-native-arrangement-view/pull/2) [`f32dc73`](https://github.com/thiagobrez/react-native-arrangement-view/commit/f32dc73cc2edae6cb290dd1bb3e8dc4332f61566) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Add Android support. `ArrangementView` arranges its panes by Material's adaptive layout rules, using the window size and the fold reported by Jetpack WindowManager, and `useHingeChange` reports the hinge angle and posture. Add the Android-only `hingePolicy` and `hingeGap` props, and export the `HingePolicy` type.

### Patch Changes

- [#1](https://github.com/thiagobrez/react-native-arrangement-view/pull/1) [`dd19d27`](https://github.com/thiagobrez/react-native-arrangement-view/commit/dd19d2794966d7977afc9a63271986d2863ef8ac) Thanks [@thiagobrez](https://github.com/thiagobrez)! - Fix pane measurements and Pressable hit testing to account for the arrangement's window position, padding, and borders. Preserve correct pane coordinates in RTL layouts and when content insets change without resizing the panes.
