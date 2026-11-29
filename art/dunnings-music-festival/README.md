# The Dunnings Music Festival art

Each background is a 480 × 270 WebP, matching the EG Arcade canvas. The pub and other buildings are drawn from the East Grinstead location references.

| File | Location |
| --- | --- |
| `rugby-club.webp` | East Grinstead Rugby Club pitch |
| `meridian-hall.webp` | Meridian Hall forecourt and meridian marker |
| `dunnings-pub-garden.webp` | The Dunnings pub garden and outdoor finale stage |

The transparent `festival-props.png` sheet has four 32 × 32 cells. From left to right, they contain the roadie flight case, the chips prize, a full pint and the burger pickup.

The summer hero sheets follow the cell sizes and frame order in `docs/characters/heroes/heroes.js`. Where the sheets have two rows, Lizzy is above George. In the two single-row sheets, Lizzy is left of George.

| File | Cell size | Frames per hero |
| --- | --- | --- |
| `hero-select.png` | 80 × 108 | Full-body select pose |
| `hero-poses.png` | 76 × 60 | Idle, spare walk pose, punch, air kick |
| `hero-moves.png` | 76 × 60 | Walk 1, walk 2, walk 3, hit reaction |
| `hero-jump.png` | 76 × 60 | Rise, hang, landing, ground kick |
| `hero-kick-prep.png` | 76 × 60 | Ground kick wind-up |
| `hero-pickup.png` | 76 × 70 | Crouching pickup |

## Bouncy castle enemy

`bouncy-castle-enemy.png` contains ten 112 × 112 cells in one transparent row. Its default facing is screen-left. Read the cells from left to right.

| Cell | Pose |
| --- | --- |
| 1 | Idle wobble |
| 2 | Squash wind-up |
| 3 | Spring-off |
| 4 | Airborne bounce |
| 5 | Landing slam |
| 6 | Hurt |
| 7 | Puncture and air jet |
| 8 | Half-deflated |
| 9 | Final sag |
| 10 | Flat fabric with snare |

The grounded frames end at the same baseline, with four transparent rows below the art. The spring-off and airborne frames sit 5 and 11 pixels above that baseline, respectively.
