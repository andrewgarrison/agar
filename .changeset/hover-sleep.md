---
'@agar/core': patch
---

A body under a resting pointer now sleeps once its hover lean has eased in, instead of redrawing every frame while hovered. Call `surface.wake()` after `setPointer`, as before.
