---
'@agar/react': patch
---

Checkbox and Radio are now jelly glass, after bilalgursen/liquid-glass's checkbox: a recessed well under a cap of clear glass that blurs and lights the page behind it. Checking wells grape up under the glass from the middle, and unchecking drains it. Its rim light turns to the cursor and it leans toward the mouse; it swells a little on keyboard focus, and sinks and squishes when pressed. Its edge is traced along the glass, so the well, the colour and the edge move with it. Both controls are now 22px. The jelly no longer carries the checked colour, so `--agar-jelly-tint` doesn't change it: set `--agar-checkbox-checked` or `--agar-radio-checked`. New custom properties: `--agar-*-well`, `--agar-*-well-hover` and `--agar-*-blur`. Removed: `--agar-checkbox-border`, `--agar-checkbox-box`, `--agar-radio-border` and `--agar-radio-circle`.
