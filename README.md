# Engineering in Motion — Cyber Sentinel

Review branch for a cinematic, non-combat robotic inspection scene. The original portfolio content, portrait, project links, filters, contact and motion preferences are preserved. The hero loads Three.js 0.180.0 from jsDelivr only when visible and motion is permitted. All models are original procedural geometry; no external model or texture assets are used. Static SVG fallback is available without WebGL or network access. No React, bundler, GSAP or physics dependency is installed.

## Run locally

From repository root, run `python -m http.server 8000` and open http://localhost:8000. Internet access is needed for live 3D; fallback works without CDN. No production build is required. Run `node tests/check.mjs` (Node 18+).

## Deploy

GitHub Pages: after browser testing and review, merge the branch into main, retain existing Pages publishing settings, and verify the build and deploy jobs and rendered URL. Vercel: import the repository, choose Other framework, no build command, root output directory, and create a preview deployment from this branch before production.

## Performance and limitations

Target: 30 FPS desktop / 24 FPS low-power devices; DPR capped at 1.5 / 1. Instanced buildings, capped particles, shared primitive geometry, visibility suspension, pointer camera movement, reduced-motion and static fallback. Models use metallic/roughness materials but are procedural prototypes, not photoreal GLB assets. Fog is distance fog, not volumetric simulation. Real frame rate, Lighthouse, console and browser navigation tests are pending. No verified formal employment history or LinkedIn URL is added. Three.js is MIT licensed: https://github.com/mrdoob/three.js/blob/r180/LICENSE. No external artwork used.
