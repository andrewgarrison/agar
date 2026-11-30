---
'@agar/react': patch
---

Add `Checkbox`, `CheckboxIndicator` and `CheckboxGroup` (`@agar/react/checkbox`). Checking a box pops a drop of grape jelly out of its centre: it overshoots the box, wobbles, and settles as the box's fill while the check draws itself in. Unchecking shrinks it away. Pressing a full box squishes it, and pressing an empty one wells up a bead that fills the box when you let go. It supports indeterminate, disabled, read-only, required and form participation, and a group's `parent` checkbox checks or unchecks the rest. Without a canvas, the box fills with plain colour. Restyle it with `--agar-checkbox-*` custom properties; the fill defaults to `--agar-accent`.
