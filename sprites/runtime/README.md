# Derived hero sprites

The original base and special sheets in `sprites/` remain byte-for-byte unchanged. These transparent runtime PNGs are built from measured, per-hero cells rather than guessed shared crops.

`hero-frames.json` records source rectangles, pose names, body baselines, horizontal anchors, and packed runtime rectangles for all seven heroes. Base atlases contain 64 poses in five columns of 480×192 output cells, rendered at the same 640×256 logical size used by the game. Each hero has eight walk frames and eight run frames. Kyle's eight run frames are the pose template; the other six heroes have generated matching run sheets in `output/imagegen/generated-run-poses/`. All seven cycles use the same pose order with a fully extended stride. Locomotion uses the body center as its fixed horizontal root so alternating foot contacts do not shift the fighter. The other action poses use matching generated art, including five clean kick poses for the original cast. Special atlases contain five distinct effect-free frames per hero. Combat trails and impacts render in the separate canvas effects pass.

Every cell places its body anchor at x=320 and its ground baseline at y=244. The builder identifies the largest opaque connected body component so detached authored dust/sparks do not move the foot anchor, retains nearby shoe fragments, and drops isolated effects/specks. Pink matte edge contamination is keyed from legacy workbench sources; the generated transparent run sheets retain their alpha and avoid color-keying costume colors. Knockdown uses the cell's horizontal centre. The seven transparent `player_*-portrait.png` files are frontal head-and-shoulders illustrations for desktop and phone selection.

| Clip | Base atlas indices |
| --- | --- |
| Idle | 25–29 (five distinct frames) |
| Light attack | 30–34 (five distinct frames) |
| Heavy attack | 6, 7, 9, 10, 11 |
| Walk | 12, 52, 51, 13, 53, 50, 14, 54 (eight-pose cycle) |
| Run | 55–62 (eight-pose cycle) |
| Hurt/recovery | 35–39 (five distinct frames) |
| Defeat | 40–44 (five-frame fall; Donald's last three cells hold his face-up landing pose) |
| Victory | 45–49 (five distinct frames) |
| Thumbs-up | 63 (unique selection hold) |
| Special | 3–7 in the special atlas (five distinct frames) |

The jump, crouch, guard, and duplicate ready poses are measured but do not add mechanics. Every hero also has an alternate full-meter special move, with a named move profile and separately rendered effect. Face-forward head-and-shoulders roster portraits are individual illustrations in `output/imagegen/hero-portraits-front/`; the builder scales them to 512×512 transparent runtime PNGs. On the desktop selection screen, the highlighted hero plays the victory/cheer clip, holds a unique thumbs-up pose from `output/imagegen/hero-selection-thumbs/`, then loops idle until selection changes. Defeat animation advances once and holds its final pose; Donald's final three cells use his face-up landing pose because the next source pose is face-down.

Each hero has a four-frame transparent weapon atlas (`ready`, `windup`, `strike`, `recover`) built from `output/imagegen/hero-weapon-poses/`. `hero-weapon-frames.json` records the grip point for each pose; the six weapon props are layered at that point and rotate with the attack. Character-select face portraits are enlarged in both the desktop cards and phone roster.

## Street weapons

`weapons/weapons-intact.png` and `weapons/weapons-broken.png` are generated transparent atlases with three equal horizontal rows: steel pipe, baseball bat, and chain. The monkey wrench, hockey stick, and street sign use canvas drawn silhouettes. Intact art is used for route pickups and attack overlays; broken variants animate briefly when durability runs out. Pickups cycle by district, and each weapon has its own damage, reach, durability, and (for the new weapons) knockback. Press E or tap near a pickup to equip it.

## Enemy atlases

`enemy_baddy1.png` through `enemy_baddy10.png` are derived from the ten copied enemy sheets and their character-specific pose sheets in `sprites/workbench/`. Each atlas uses 640×320 cells and a shared floor line at y=315. `enemy-frames.json` records the 13 original plus 25 new crops per enemy. Idle, attack, walk, hurt, and defeat each use five different drawings.

Rebuild these atlases with `node scripts/build-enemy-sprites.mjs` while the repository is served at `http://127.0.0.1:4173`, with Playwright available as described above. Hero, enemy, and thrower builders read `sprites/workbench/`; the originals remain in their existing directories untouched.

## Traffic and combat additions

`vehicles.png` is a separate transparent 4×2 atlas: the top row is the armored van and the bottom row is the motorcycle. Its eight frames stay inside 640×320 cells with the shared y=302 ground anchor. Rebuild it from `sprites/workbench/vehicles-traffic-sheet.png` with `node scripts/build-vehicle-sprites.mjs`. Street traffic is scheduled through the nine districts and has independent warning, collision, and impact rendering; no dust or impact effects are baked into vehicle art.

Player light attacks chain to a four-hit finisher. During the combo cancel window, dodge then hit again for a Rush Strike. Selected late-wave enemies have armor, reduced resistance to light hits, and a long, telegraphed charge that can be avoided by moving out of its lane.

To rebuild, serve the repository at `http://127.0.0.1:4173`, then run `node scripts/build-hero-sprites.mjs` with Playwright available. Set `PLAYWRIGHT_MODULE` to an existing Playwright module if needed; `GAME_URL` overrides the server URL. The builder is development-only. The shipped game continues to load through `index.html` without packages or a build step.
