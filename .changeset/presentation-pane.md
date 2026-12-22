---
'react-native-arrangement-view': minor
---

Adds `presentationPane` on iOS. Set it to `"secondary"` (or `"primary"`) and, while the panes are side by side, sheets open over that pane instead of where iOS puts them, which around a half-open hinge is the leading side. An `Alert` from React Native opens centered over the pane. Sheets use `UISheetPresentationController.preferredPlacement`, so they need iOS 27.
