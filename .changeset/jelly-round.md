---
'@agar/core': patch
---

Add a `round` option to `JellyBody` (and `JellyBody.round`): how far the renderer rounds the ring out, 10px by default. A body is never drawn smaller than a circle twice its rounding across, so small controls like a 20px checkbox pass less to keep their size and square corners. `outlinePath` takes the body's rounding as an optional third argument.
