# Argent homepage

Homepage for Argent, the native DEX on LitVM (LitVM Tesseract, Cohort 1). App: https://testnetargentdex.com/

- `v2/` the site: static HTML/CSS/JS (three.js, GSAP, Lenis vendored in `v2/vendor/` with licences).
  Run locally with `python -m http.server 5191` inside `v2/`, then open http://127.0.0.1:5191/
- `gen/` asset generators: `gen/kit/` is the Blender 5.2 kit that renders every section graphic,
  `gen/obverse.py` / `gen/reverse.py` make the coin face maps, `gen/logo/` rebuilds the official mark as vector.
- `tools/` QA capture scripts and `bundle2.py` (single-file HTML build).

Read `HANDOFF.md` for the full picture: decisions, pipeline, what is real vs unconfirmed.
