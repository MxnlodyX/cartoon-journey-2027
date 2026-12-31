# Technical specification
Use Vite + React + TypeScript + three + @react-three/fiber + @react-three/drei. Static SPA; Vercel preset Vite. Prefer this over Next.js to reduce scope. Use simple CSS and React state; no backend. Use compatible dependency versions and lockfile. No paid services. Use procedural meshes, no GLB dependency. The supplied image is reference only.

Suggested modules:
- src/game/Scene.tsx, Cat.tsx, Player.tsx, Level.tsx, Fireworks.tsx, Envelope.tsx
- src/game/levelData.ts, physics.ts, state.ts
- src/ui/Controls.tsx, StoryOverlay.tsx, Letter.tsx, HUD.tsx
- src/content.ts (all editable copy)

Player: fixed-step or clamped-delta simulation, gravity ~18 units/s², jump velocity ~7.5 units/s, speed ~4.5 units/s. Tune to layout. Ground collision only when descending across platform top with footprint inside safe landing area; resolve consistently, avoid tunneling; use a simple platform collision solver or Rapier if already familiar. Jump buffer ~120 ms, coyote time ~100 ms. Keep last checkpoint. Camera follows from behind with smoothing, fixed heading looking forward (-Z). Keyboard WASD/arrows + Space; mobile left joystick and right jump button with pointer capture, touch-action:none, multitouch, clear input on cancel/blur. Normalize diagonal movement. Prevent page scrolling during gameplay; letter overlay scrolls independently.

State machine: title, intro, playing, cinematic, envelopeReady, letterOpen, finished. Explicit transitions; cinematic trigger once; replay resets state. Pause movement while overlays active. Use elapsed time rather than frame counts; pause safely on tab hide. Envelope interaction requires proximity and explicit button (or automatic pickup then explicit open). Camera and controls restored reliably.

Visuals: simple ambient + directional light, fake contact shadow, instanced stars/flowers where useful, capped DPR 1–1.5, no expensive postprocessing or real-time shadows by default. Fireworks via bounded reusable particle pool; reduced-motion mode. Audio optional original synthesized tones via Web Audio, start on user gesture; no copyrighted recordings. Use CSS safe-area insets, landscape and portrait layouts. Provide WebGL unsupported fallback with direct greeting access.

Validation: npm install; npm run build; npm run lint if configured; test pure physics/state logic with Vitest if time. Browser smoke test desktop and mobile viewport if browser available. Verify stage traversal, jump/respawn, checkpoints, countdown, envelope pickup, letter, replay, touch controls. Do not report real-device testing unless actually done.

Deployment: npm run build -> dist. Vercel static deployment (npx vercel, then npx vercel --prod only with authorization). No secret required. Include README and screenshot if possible. A public URL is not guaranteed private; avoid personal photos or sensitive details.
