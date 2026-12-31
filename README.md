# Cartoon's Journey to 2027

A mobile-first 3D platformer and New Year greeting. Guide Cartoon, a black kitten, through three stages to see the fireworks. The opening and card are in Thai.

![Cartoon on the starting hill beneath the night sky](docs/title.jpg)

## Run locally

Use Node.js 22.12+ or 24 and npm. The project uses Vite, React, TypeScript, Three.js, React Three Fiber and Drei.

```sh
npm ci
npm run dev
```

## Play

- On a phone, turn the screen sideways. The game pauses in portrait and resumes when you return to landscape.
- Drag the left joystick and tap **Jump** with your other thumb. On desktop use WASD or arrows and Space. Keep moving during jumps and aim for the pale circles on the stars.
- Follow the arrows up the garden steps, turn left across the lava on basalt pillars, then climb the stars and jump over the striped rail. Contact with lava or the rail returns Cartoon to the last checkpoint. Lanterns mark the larger islands. Checkpoints save automatically for this playthrough. Falling gives unlimited retries. Settings offers reduced motion, a checkpoint reset and a return to the title.
- Follow the glowing star on the hill. Watch or skip the countdown and fireworks. When control returns, collect the pink café ticket on the left and the letter on the right in either order. Walk close and tap the prompt or press E. Close each card to continue exploring.
- **Save PNG** downloads an illustrated ticket for a meal paid for by the sender. You can also take a screenshot. This is a personal invitation, redeemable with the sender only. The stripe pattern is decorative.
- Audio begins after a gesture. The speaker toggles music and effects. There is no account, server storage or tracking. Reloading resets progress.
- A WebGL 2 browser is required for 3D. A direct greeting is available if WebGL is unavailable.

![The second checkpoint overlooking the uphill and downhill lava crossing](docs/lava.jpg)

## Edit the greeting

Change `src/content.ts` to revise the Thai intro, stage messages, greeting, prompts, café ticket, card and signature. Rebuild before sharing. The original brief and `assets/cartoon-reference.png` are design references. All models and effects are generated in code, the accompaniment uses Web Audio, and the fonts ship locally.

## Verify

```sh
npm test
npm run build
npm run preview
```

Vitest checks movement, jump timing, safe landing areas, all 18 crossings, raised landings, lava and rail collisions, checkpoint recovery, the ending and replay. The build runs TypeScript first. Preview serves the production files.

For browser tests, start **npm run dev** in a separate terminal. The Playwright script imports the development physics module to time keyboard events against simulation ticks. It uses the real movement solver and does not teleport the player. It also uses Chromium touch events for the first jump and fall in landscape, checks the portrait prompt, ticket download and reduced motion and tests the greeting fallback.

```sh
npx playwright install chromium
npm run test:browser
```

Alternatively, use `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser` with a compatible installed browser. Set `GAME_URL` if the development server is on a different port. The test writes ending screenshots to `test-results/`.

## Vercel

Use the Vite preset at the repository root, install with `npm ci`, build with `npm run build`, and serve `dist/`. No environment variables, API routes or redirects are required. For an authorized preview run `npx vercel`. For an authorized production release run `npx vercel --prod`. Anyone with access to the site can read the bundled greeting.
