---
'@agar/core': patch
---

`JellySurface.resize()` now redraws straight away. Resizing clears the canvas, and a ResizeObserver runs after the frame's draw, so a container that resized every frame (a button growing to fit its pending content) painted no jelly at all until it stopped. `JellySurface.drawNow()` draws a surface's bodies on demand. A body can now be drawn as soon as it's placed: `place()` lays its ring on the new shape, so `ready` is true before its first step, and a slow device shows where it starts.
