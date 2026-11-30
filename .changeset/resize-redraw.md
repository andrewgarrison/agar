---
'@agar/core': patch
---

`JellySurface.resize()` now redraws straight away. Resizing clears the canvas, and a ResizeObserver runs after the frame's draw, so a container that resized every frame (a button growing to fit its pending content) painted no jelly at all until it stopped.
