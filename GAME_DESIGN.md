# Game design
Title: Cartoon's Journey to 2027
Tagline: Every little jump brings you closer to a brighter year.
Genre: third-person 3D cozy obby, 3–5 minutes, no enemies, no timer, unlimited retries.
Art: midnight indigo sky, lavender clouds, warm golden lights, floating grassy islands, soft low-poly shapes. Use assets/cartoon-reference.png as visual guidance. Cartoon is a round black kitten with short legs, large gold eyes, cream scarf, pink inner ears and curved tail. Build from spheres, ellipsoids and simple meshes; animate paws, tail and body bounce. Keep silhouette readable against the sky.

## Flow
Title screen -> short skippable opening -> tutorial -> Stage 01 -> Stage 03 -> Stage 04 -> Stage 05 -> countdown/fireworks -> falling envelope -> collect -> greeting card -> free viewing / replay.

## Layout (world units; forward is -Z)
All platforms have top surface y=0 unless specified. Use player radius ~0.32 and tune after playtesting. Coordinates are initial design, not immutable. Each tuple is (x,z,width,depth). Provide visible path, safe landing areas and checkpoints.
- Stage 01: spawn (0,0,6,6); platforms (0,-5.5,3,3), (1,-9.5,3,3), (-0.5,-13.5,3,3); checkpoint island (0,-18,6,5). Tutorial prompts movement and jump. Grass, flowers, lanterns.
- Stage 03: star platforms (0,-23,3.4,3.4), (1.4,-27,3.4,3.4), (-1,-31,3.4,3.4), (0,-35,3.4,3.4); checkpoint (0,-40,6,5). Use extruded stars with a clearly visible safe central landing area; collision must match safe area, not invisible corners. Glow on landing. No disappearing platforms for MVP.
- Stage 04: wide garden path islands (0,-46,5,5), (0,-52,5,5), (0,-58,6,6); checkpoint (0,-58,6,6). Lanterns, flowers, gentle visual transition. No moving platforms required.
- Stage 05: final hill (0,-65,10,8); a glowing marker near (0,-66) triggers ending once. Provide safe walking space, prevent accidental falls during cinematic. Return controls after envelope lands near (2,-64).

## Ending sequence
Enter marker -> lock controls and position camera behind cat -> 3,2,1 countdown (3 sec) -> fireworks (8–12 sec) and Happy New Year 2027 -> envelope descends with sparkles (3 sec) -> restore camera/control -> player walks to envelope -> Open Letter interaction -> readable card. Allow skip cinematic and a replay-fireworks button. Never require real-world midnight. Do not auto-open card before pickup.

## Feel and accessibility
Checkpoint on each stage; respawn when falling below y=-8. No lives lost. Coyote time and jump buffer. Show progress (1/4 etc, even though original stage IDs are 01/03/04/05). Optional audio only after user gesture; mute button. Reduced motion mode, skip intro/cinematic, no flashing screen-wide effects. No hard-to-read text over scenery.
