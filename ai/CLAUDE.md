## Liquid UI form showcase

In this UI template/showcase, we show a transparent, drop-like, ui with buttons and textboxes and with a filler text.

## Description

Create a small, self-contained web project that renders a "Liquid Glass" style form (in the spirit of Apple's Liquid Glass / glassmorphism with refraction). Produce all files listed below and ensure it runs with no build step (plain HTML/CSS/JS). Keep code small, commented, and production-friendly.

Project contract (inputs/outputs)
- Input: no server required; the form fields are local (Name, Email, Message) and a toggle switch.
- Output: a working UI demo that logs form submission to the console and toggles the switch state visually and via ARIA. No backend required.

Required deliverables (files)
- index.html — contains the demo form and SVG filters.
- styles.css — all styles and CSS variables; include the liquid-glass filter usage.
- script.js — small JS to wire the toggle switch, form submit (console.log), and a control knob to toggle effect on/off.
- README.md — short usage instructions and compatibility notes.
- OPTIONAL: tests/basic-smoke.html or a very small JS test harness that verifies form submits and switch toggles.

Visual & UX requirements
- UI must include:
  - 3 text boxes: Name (text), Email (email), Message (multiline).
  - Primary button: Submit.
  - Secondary button: Cancel (resets fields).
  - A toggle switch component (acts like an on/off switch).
- Layout: centered card/panel on a full-bleed background image (or gradient). Panel should look like a floating refractive "liquid glass" surface with rounded corners and a bezel.
- Provide two modes: full Liquid Glass (Chrome/Chromium with SVG displacement + backdrop-filter: url(#...)) and graceful fallback for non‑Chromium browsers (frosted blur + subtle overlay + border).
- Expose a few CSS variables at the top for tweakable parameters: --bezel-width, --refraction-scale, --specular-opacity, --glass-opacity, --blur-level.

Technical implementation requirements
- Use an SVG displacement map + <feDisplacementMap> + <feImage> approach for the refraction; use the filter as a backdrop-filter in Chromium:
  - Example pattern: .glass { backdrop-filter: url(#liquidGlassFilter); } (use only where Chromium supports it).
- Provide a fallback style using:
  - backdrop-filter: blur(...) saturate(...); and layered translucent background + border + box-shadow.
- Compute or embed a small displacement map image (data URI) or include a tiny JS routine that generates a radial displacement map canvas->dataURL for demo purposes. If generating in JS, ensure it runs fast and caches results.
- Add a specular highlight layer in the filter (or as an overlay element) to mimic rim lighting.
- Keep the SVG and filter sizes adaptive: ensure it covers the element and scales with the element size. Note the limitation: SVG-as-backdrop-filter works best in Chromium; document this in README.

Accessibility & interaction
- All inputs must have visible labels and be keyboard-navigable.
- The switch must implement role="switch", be focusable, respond to Space/Enter, and update aria-checked.
- Buttons must be keyboard operable and have focus styles that remain visible over the glass.
- Contrast: ensure text on the glass meets WCAG AA where possible; provide alternative non‑glassy high-contrast theme if effect is off.

Performance & constraints
- Keep the demo lightweight. Precompute displacement map samples; avoid re-building maps every frame. Document any heavy operations.
- Avoid external libraries; plain HTML/CSS/vanilla JS only.
- Minimize reflows: animate transform/opacity where possible.

Edge cases to handle
- Resize: the filter must still look reasonable after resize; provide a simple resize handler if necessary to re-generate maps.
- Slow devices / mobile: provide an "reduced-motion" and "reduced-effects" fallback (prefers-reduced-motion, and a toggle to disable heavy refraction).
- Non-supporting browsers: fallback to blur + overlay; ensure UI remains usable.

Testing & verification (basic)
- Provide a small self-check: when loaded, the console prints "Liquid Glass demo ready".
- Provide a tiny script or instructions in README to manually verify:
  - Submit logs form values.
  - Switch toggles aria-checked and class.
  - Toggle effect-off button disables refraction and shows fallback.

Code style & comments
- Keep files small and well commented, especially around the SVG filter and displacement map generation.
- Use semantic HTML and CSS variables for easy tuning.

README content (brief)
- What the project is, how to open (open index.html in Chromium for full effect), known limits (Chrome-only for SVG-as-backdrop-filter), and how to tweak CSS variables.
- Short note about progressive-enhancement and accessibility support.

## TODO

- [X] Add a switcher that allows cycling the background pattern between default, checkerboard pattern, and gridlines pattern to showcase the transparency of the form.
- [X] Make the main form draggable around to showcase how it passes the light from the below.
- [X] The form must simulate (similar to https://kube.io/blog/liquid-glass-css-svg/), an actual transparent glass with curved edges.
- [X] BUG: main form is not draggable but should be
- [X] BUG: form is not transparent but should be
- [X] BUG: when dragging the form around, it should simulate the behavior of moving a glass across the surface. It should reflect the light like a natural glass would do.
- [X] Remove name, email, message fields from the form, they are not needed, as well as enable-notifications button. 
- [X] Remove 'Gridlines' option from the pattern switcher.
- [X] When liquid glass is on, the toggle should have text "Liquid Glass is ON", when off - "Liquid Glass is OFF"
- [X] When liquid glass is off, text is not readable on the form because of the font color. Improve readability.
- [X] Check out this page https://codepen.io/lassiterda/pen/vEOpqMa and copy the style and code
- [X] Read ai/liquid-glass-sample.html, ai/liquid-glass-sample.js and ai/liquid-glass-sample.css and use the implementation there to make transparency more like a uniform droplet, instead of a warped glass (current).
- [ ] Apply the style from ai/liquid-glass-sample.css to our liquid glass form