# CSS Battle Solutions

Collection of HTML/CSS solutions for [CSSBattle](https://cssbattle.dev/) targets, organized by battle (29 solutions across 11 battle directories plus 1 root-level solution).

## Solutions

| Battle | Solution | Description |
| --- | --- | --- |
| `aspect` | [pokeball.html](aspect/pokeball.html) | Pokéball using two rounded semicircles (bottom rotated `180deg`), center stripe, and bordered circle button. |
| `backface` | [christmas_tree.html](backface/christmas_tree.html) | Three stacked CSS border triangles (`width: 0; height: 0; border-bottom`). |
| `christmas` | [giftbox.html](christmas/giftbox.html) | Four square gift quadrants with two bordered teardrop ribbon loops (`scaleX(-1)`). |
| `christmas` | [snowman.html](christmas/snowman.html) | Stacked circles for body/head, dark rectangles for hat/eyes, and a bordered pill scarf. |
| `clip` | [bee.html](clip/bee.html) | Mirrored rounded body/wing halves (`scaleX(-1)`), three dark stripes, and a circular eye. |
| `clip` | [hippo.html](clip/hippo.html) | Layered rounded head/snout divs, rotated pill nostrils/ears, and dot eyes. |
| `conic` | [equals.html](conic/equals.html) | Two opposing vertical semicircles, right half rotated `180deg`. |
| `grid` | [eclipse.html](grid/eclipse.html) | Crescent moon masked by an offset `background: inherit` circle over a `45deg`-rotated square mountain. |
| `grid` | [lamp.html](grid/lamp.html) | Vertical stand with a trapezoid lampshade built from transparent side borders and a solid bottom border. |
| `grid` | [lotus.html](grid/lotus.html) | Three leaf petals (`border-radius: 100px 0 100px`) arranged via `rotate(-50deg)` and `scaleX(-1)`. |
| `grid` | [wig.html](grid/wig.html) | Two mirrored asymmetrically rounded rectangles (`scaleX(-1)`). |
| `hover` | [pacman.html](hover/pacman.html) | Yellow circle notched with a `45deg` black square mouth, three pellets, and a ghost with three `45deg` bottom cutouts. |
| `hover` | [tetris.html](hover/tetris.html) | 22 fixed `45x45px` tiles placed on explicit row/column coordinates with color classes. |
| `inline` | [horizon.html](inline/horizon.html) | Four full-viewport stacked horizontal color bands offset by `top`. |
| `inline` | [suffocate.html](inline/suffocate.html) | Four-pointed star carved by four background-colored circles over a `45deg`-rotated dark square. |
| `pilot` | [acid_rain.html](pilot/acid_rain.html) | Diagonal stack of one circle and two teardrop shapes (`border-radius: 100px 0 100px 100px`). |
| `pilot` | [carrom.html](pilot/carrom.html) | Four `50x50px` corner squares. |
| `pilot` | [cloaked_spirits.html](pilot/cloaked_spirits.html) | Three arched pillars topped with thick-bordered circular rings. |
| `pilot` | [forking_crazy.html](pilot/forking_crazy.html) | Fork head, handle, four rounded tines, and three inverted background-colored slot masks. |
| `pilot` | [leafy_trail.html](pilot/leafy_trail.html) | Three horizontally overlapping leaf shapes (`border-radius: 100px 0`). |
| `pilot` | [missing_slice.html](pilot/missing_slice.html) | Three quarter-circle pie wedges positioned via `scaleX(-1)` and `rotate(180deg)`. |
| `pilot` | [push_button.html](pilot/push_button.html) | Rectangle masked by a centered background circle and a thick-bordered inner circle. |
| `pilot` | [simply_square.html](pilot/simply_square.html) | Single `200x200px` top-left square. |
| `pilot` | [ups_and_downs.html](pilot/ups_and_downs.html) | Three alternating semicircles flipped with `transform: scale(1, -1)`. |
| `rotate` | [letterb.html](rotate/letterb.html) | Rounded half-bowl flipped with `scaleY(-1)` (partial: CSS defines `.a`/`.b`/`.c`, markup renders one div). |
| `rotate` | [lettero.html](rotate/lettero.html) | Single pill div with `20px` border and outer/inset `box-shadow` for 3D depth. |
| `spacing` | [raindrop.html](spacing/raindrop.html) | Three teardrop shapes rotated to `45deg`, `-45deg`, and `225deg`. |
| `spacing` | [sunrays.html](spacing/sunrays.html) | Seven thin rounded bars arranged radially with explicit `top`/`left` and `rotate(...)`. |
| `zindex` (root) | [zindex_piano.html](zindex_piano.html) | Dark piano base layered beneath seven white keys and five black keys in DOM paint order. |

## Usage & Viewing

- **Gallery Index**: Open [index.html](index.html) directly in your browser (or via any static server) to browse, filter, search, and inspect all 29 visualizations at `400x300px` without duplicating any solution code.
- **Netlify Deployment**: Connect the repository in Netlify (or deploy with Netlify CLI) using [netlify.toml](netlify.toml); it is preconfigured to run `node --test tests/gallery.test.cjs`, preserve raw quirks-mode fragments via `skip_processing = true`, allow same-origin iframe previews, and return `404` for `/tests/*`.
- **In CSSBattle**: Copy the contents of any `.html` file and paste it directly into the corresponding target editor on [cssbattle.dev](https://cssbattle.dev/).
- **Locally in a browser**: Open any `.html` file directly in your browser and set the viewport size (for example, via DevTools device toolbar) to `400x300px`.

> **Note**: Solution files are raw CSSBattle fragments without a `<!DOCTYPE html>` declaration. Browsers render them in quirks mode, matching CSSBattle's `400x300px` iframe, where declarations such as unitless lengths in [zindex_piano.html](zindex_piano.html) and [clip/bee.html](clip/bee.html) rely on quirks mode.

## Adding New Solutions

1. Place new solutions under `<battle>/<target_name>.html` using lowercase `snake_case` filenames.
2. Add the new entry to `SOLUTIONS` in [gallery.js](gallery.js) and link it in the solutions table above.
3. Run `node --test tests/gallery.test.cjs` to verify filesystem parity and gallery helpers.
