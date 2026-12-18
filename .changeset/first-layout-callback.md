---
'react-native-arrangement-view': patch
---

`onArrangementLayoutChange` is called with the first layout even when the native view reports it before the callback's effect subscribes. Before, an arrangement that the native view laid out that quickly never told the callback, and a screen that kept the layout in state stayed on its initial value until the layout changed again.
