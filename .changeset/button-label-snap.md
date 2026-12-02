---
'@agar/core': patch
'@agar/react': patch
---

A button whose label gets shorter all at once (say, "Save changes" becoming "Saved" when its action settles) no longer has its jelly cut off square at the canvas's edge as it springs to the new width. Right-aligned and centred buttons now spring from where they were on screen instead of jumping. Adds `JellyBody.shift()` and `JellyBody.extent` to move a body whose container moved, and `JellySurface.setReach()` to reach a canvas past its margin for a while.
