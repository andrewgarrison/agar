---
'@agar/react': patch
---

Button content marked `data-show="pending"` or `"idle"` now morphs in and out instead of popping: it swells in on a gelatin spring as the label springs open to make room, and shrinks away as the room closes. The jelly springs to the button's new width rather than snapping to it. With reduced motion, the swap is instant. The pending button also breathes more gently (1.2px waves, down from 2px).
