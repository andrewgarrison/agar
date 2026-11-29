---
'@agar/core': patch
---

Keep jelly physics in real time down to 4 fps (it used to slow down below 10 fps). A popover with a jelly trigger can draw at about 5 fps on a software renderer, and its jelly has to finish shrinking before the closing panel hides.
