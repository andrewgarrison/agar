---
'@agar/core': minor
'@agar/react': minor
---

Popovers now drip out of their trigger: the panel's jelly starts as a drop under the trigger, stays joined to it by a neck that thins and snaps as the panel grows, and tucks back up into it on close. `@agar/core` adds `JellyBody.neck` (a `Neck`: a box the body melts into and isn't drawn inside, with `attach`, `attachAtOnce`, `detach` and `clear`), and rounded goal shapes now spread their ring points evenly round the corners, so a panel's corners stay round. Every body carries the neck, so each component grows by about 1.4 kB (brotli).
