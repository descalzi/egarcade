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

## Magician enemy

`magician-enemy.png` has ten 112 × 112 cells in one transparent row. The magician faces screen-left. Read the cells from left to right.

| Cell | Pose |
| --- | --- |
| 1 | Idle wand twirl |
| 2 | Fan of cards wind-up |
| 3 | Card throw |
| 4 | Bow with hat swept off |
| 5 | Vanish in purple smoke |
| 6 | Hat and smoke wisp |
| 7 | Reappear from hat |
| 8 | Hurt with hat askew |
| 9 | Seated defeat |
| 10 | Legs in hat with guitar beside it |

`magician-card-projectile.png` has four 32 × 32 cells in one transparent row. From left to right, the card is face-on, turning, edge-on and turning back. The trail extends to the right for a projectile travelling left.

## Rugbier enemy

`rugbier-enemy.png` contains nine 112 × 112 cells in one transparent row. The Rugbier faces screen-left in combat. Read the cells from left to right.

| Cell | Pose |
| --- | --- |
| 1 | Crouched idle |
| 2 | Scrum crouch wind-up |
| 3 | Charge, first stride |
| 4 | Charge, opposite stride |
| 5 | Skid with grass |
| 6 | Stunned |
| 7 | Hurt |
| 8 | Defeated on his back |
| 9 | Dazed sit-up with microphone rolling away |

`rugbier-carry-off.png` contains two 192 × 96 cells in one transparent row. The teammates face screen-right and alternate their strides as they carry the Rugbier overhead.

## One Man Band enemy

`one-man-band-enemy.png` contains ten 112 × 112 cells in one transparent row. The musician faces screen-left in combat and screen-right as he flees. Read the cells from left to right.

| Cell | Pose |
| --- | --- |
| 1 | First idle stomp |
| 2 | Opposite-foot stomp |
| 3 | Drumstick wind-up |
| 4 | Drumstick throw |
| 5 | Cymbal wind-up |
| 6 | Cymbal throw |
| 7 | Hurt with harmonica popping out |
| 8 | Defeat with instruments flying |
| 9 | Seated daze in the instrument pile |
| 10 | Rightward escape with the keyboard left behind |

`one-man-band-projectiles.png` contains eight 32 × 32 cells in one transparent row. Cells 1–4 show the drumstick rotating end over end in quarter turns. Cells 5–8 show the cymbal face-on, tilted, edge-on and tilted back.

## Stage 1

| File | Size | Use |
| --- | --- | --- |
| `west-street.webp` | 480 × 270 | West Street walk-over |
| `sunnyside-recreation-ground.webp` | 480 × 270 | Bouncy castle arena |
| `story-opening.webp` | 800 × 450 | Opening story at the pub |
| `story-snare.webp` | 800 × 450 | Recovery of the snare at Sunnyside |

The reveller faces screen-right. Each transparent sprite sheet is one row. Read cells from left to right.

| File | Cell size | Poses |
| --- | --- | --- |
| `reveller-zombie.png` | 76 × 60 | Walk A, walk B, attack wind-up, grab |
| `reveller-zombie-hurt.png` | 76 × 70 | Recoil with hat airborne, knocked down |
| `reveller-zombie-rise.png` | 76 × 60 | Low crouch, rising and reaching |
| `reveller-zombie-sink.png` | 76 × 60 | Original flat knockdown, bend knees on back, roll onto upper back, tight tuck |

For a buried spawn, open the hole and raise the two rise poses through its ground line before switching to the walk cycle. On defeat, start with the original flat knockdown in the first sink cell. Play the next three cells as the reveller curls up from his back, then lower the final tucked pose through the hole’s ground line and close the hole. The Big Reveal’s `drawShopperZombie` and `drawPortal` in `docs/play/js/enemies.js` show how to clip the sprite at ground level and animate the hole. The reveller sheets supply the character art. The episode renderer supplies the hole, clipping and movement.

Location references include John Baker’s [West Street photograph](https://www.geograph.org.uk/photo/2413355) and Ed of the South’s [Sunnyside Recreation Ground photograph](https://www.geograph.org.uk/photo/3560585).

## Remaining stage art

| Stage | Approach background (480 × 270) | Existing arena | Story poster (800 × 450) |
| --- | --- | --- | --- |
| 2 | `east-court-approach.webp` | `meridian-hall.webp` | `story-guitar.webp` |
| 3 | `sports-club-approach.webp` | `rugby-club.webp` | `story-microphone.webp` |
| 4 | `dunnings-pub-gate.webp` | `dunnings-pub-garden.webp` | `story-keyboard.webp` |

`budgins-corner.webp` is an additional 480 × 270 gameplay background with a fictional green corner shop, Victorian terraces and a clear foreground lane.

`letisgo-street.webp` is a 480 × 270 gameplay background with the LetisGo Italian restaurant, a burger shop and a stone church along an English terrace.

The recovery posters show what happened after each boss. The recovered instruments appear in those posters and in the finale’s band art. The story renderer supplies the caption.

Location references include the Town Council’s [East Court Grounds](https://www.eastgrinstead.gov.uk/east-court/grounds/), the [East Grinstead Sports Club site](https://egsc.org.uk/), and the supplied Old Dunnings Mill frontage and garden photos. The backgrounds adapt those views to leave room for a side-scrolling fight.

## Festival enemies and bonus

The transparent enemy sheets use one row of 76 × 60 cells. Read poses from left to right. The deckchair, bunting snake and flamingo face screen-right. The deckchair’s hop and flamingo’s hop sit 5 pixels above their grounded baseline.

| File | Cells | Poses |
| --- | --- | --- |
| `deckchair-enemy.png` | 5 | Folded idle, hop, open jaws, snap shut, broken collapse |
| `bunting-snake-enemy.png` | 4 | Slither A, slither B, stretched dash, defeat knot |
| `inflatable-flamingo-enemy.png` | 5 | Idle, hop, hit squash, tall rebound, popped |
| `rolling-roadie-crate-enemy.png` | 5 | Upright, first end, inverted, other end, burst open |

`ice-cream-bonus.png` is a transparent 40 × 40 pickup for the 750-point bonus.

## Finale and launch art

`dunnings-stage-finale.webp` is a 480 × 270 view for the final performance. The Dunnings pub and sign occupy the left third. The stage occupies the right two thirds, with boards spanning approximately x = 175–470 and y = 160–205. The wooden front face ends at y = 222, where the lawn begins. The wider `dunnings-pub-garden.webp` is the gameplay arena.

A tested starting layout places the musicians’ centres at x = 221, 290, 359 and 428 and their feet at y = 187, 194, 199 and 194. Draw each 96 × 96 cell at 76 × 76 to space the four performers across the deck. The performer sheets share the same cell size and baseline across all four bands. Place the audience along the lawn and clip any figures that extend past the bottom of the frame.

Both finale sheets use transparent 96 × 96 cells. Each row is a separate four-frame loop.

| File | Dimensions | Row order |
| --- | --- | --- |
| `finale-performers.webp` | 384 × 384 | Disco drummer, guitarist, singer, keyboard player |
| `finale-performers-rock.webp` | 384 × 384 | Rock drummer, electric guitarist, singer, keyboard player |
| `finale-performers-jazz.webp` | 384 × 384 | Jazz drummer, double bassist, saxophonist, pianist |
| `finale-performers-oompah.webp` | 384 × 384 | Oompah drummer, tuba player, trumpet player, accordionist |
| `finale-crowd.webp` | 384 × 192 | Family with child on shoulders, grandparent with dancing children |

The launch images share a cover illustration with space above the characters for the site title. Use `episode-poster.webp` at 1120 × 630, `episode-poster-small.webp` at 560 × 315, and `episode-share.webp` at 800 × 450.
