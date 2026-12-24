# ELORA boutique prototype

Visit /experience to replay the introduction. The root redirects first-time visitors to the experience and returning visitors to the existing customer homepage. Skip Experience and Explore ELORA set the preference cookie.

## Production assets to replace

- Storefront geometry: refine the stone facade, display windows and brass framing.
- Boutique shell: replace procedural walls, floor, lighting and doors with a coordinated GLB interior.
- Shelf merchandise: see "Shelving and collections" below for the models still missing.
- Preparation table: replace the procedural table with a matching GLB.
- Gift assembly: see "Gift assembly" below for the models and textures still missing.
- Add approved ELORA artwork and material textures to the packaging and card.

The prototype uses the locally bundled Three.js module and a normalized native scroll timeline. Reduced motion disables scroll smoothing. Browsers without WebGL use the cupboard still. The facade and interior share one scene.

Facade texture source: `limestone-Diffuse/nor_gl/arm.jpg`, a tileable 2K limestone generated for ELORA (arm packs ambient occlusion in red and roughness in green). The earlier `stone-*.jpg` scans are no longer loaded.
Interior materials — Poly Haven Wood Table 001 and Marble 01, CC0. Local 1K diffuse, normal and roughness maps. Flower petals, gift bows and confectionery displays use procedural geometry.

## Shelving and collections

- `boutique-kit.js`: shared palette, materials, geometry builders, shelf lighting and per-bay batching.
- `boutique-products.js`: the merchandise, one function per product.
- `collections.js`: `BoutiqueShelfUnit`, signage, and the dressing of each shelf. Six categories, four shelf arrangements each, 16 bays. Edit the `right` and `left` lists to reorder bays.

The shelf LEDs and ceiling wash are line lights evaluated in the material shader, replacing one point light per bay.

All merchandise is modelled in code; no GLB/GLTF product models or scanned product textures were available. To reach photographic quality, source:

- GLB models: plush teddy, garden roses, hydrangeas, foliage, wrapped bouquet, perfume bottles, reed diffuser, pralines, chocolate bars, satin bows.
- PBR texture scans: satin, plush, matte and textured cardboard, leather, brushed champagne brass, glazed ceramic, candle wax, chocolate.
- Real ELORA label and packaging artwork, and photographs for the frames.
- True glass refraction: glass is currently approximated with transparency and edge highlights to keep scrolling smooth.

## Remaining photographic detail
- Botanical scans of climbing roses, leaves and hand-tied hydrangeas with translucency and veins.
- Upholstered teddy with fur, tailored velvet drape folds and woven satin bow models with fabric normal and sheen maps.
- Bevelled brass hardware, frosted pendants, chandelier and embossed signage meshes.
- Honed limestone, brushed brass and polished marble scans with ambient occlusion, plus calibrated exterior and interior light probes.
- Current contact shading uses local shadow planes. Foreground defocus uses a separately rendered botanical layer. Reflections use a single local cube capture.

## Exterior display windows

`window-display.js` builds both windows: limestone surround, brass glazing, drape, five ivory gift boxes, centrepiece, garland, planters and lanterns. The right window mirrors the left with small shifts in the boxes. The plinth deliberately carries no lettering.

All of it is modelled in code. Still missing for a photographic result: GLB scans of garden roses, hydrangea, eucalyptus and rose foliage; a cloth-simulated satin bow; a draped velvet curtain; and scanned satin, velvet and brushed-brass textures.

`facade-wide.jpg` and `facade-tall.jpg` are stills of the opening view shown while the scene loads. Recapture them, and bump their `?v=`, whenever the storefront changes.

## Gift assembly

`gift-assembly.js` builds the box and everything in it; `atelier.js` keeps the wrapping table, its props and the lamp. One lid and one box serve all eight stages, each .05 of scroll from .45 (the last runs .80 to .89): The Gift Box, The Foundation, The Candle, Fine Chocolates, The Flowers, The Perfect Gift, Beautifully Packed, ELORA Signature. Every pose is a pure function of progress, so scrolling back reverses it.

- The crinkle paper is 748 instanced strands. Each works out at start-up how it yields to the products (nudged aside or pressed flat), so change `rests` whenever a product moves.
- Everything must stay below the rim (H = .56) or the lid will cut through it.
- The contents are a closed candle, a six-piece chocolate box and one burgundy and two ivory roses with baby's breath. `CANDLE` and `SWEETS` hold their resting places; `make` lists the six chocolates.
- Nothing but the camera moves from .70 to .75, so shadows are not redrawn there (`rest` in `boutique.js`). Extend that check if anything is animated in that range.
- The candle glass uses physical transmission, which redraws the scene once more. `boutique.js` draws that pass at a quarter of the width and height, and daylight shadows are frozen once the doors are open.
- The exterior of the box carries no lettering or symbols.
- The ribbon is one gesture (`tieRibbon`): two half wraps across, two along, then each end feeds a loop and a tail through the crossing and the knot winds around it. Each piece is a closed strip of cloth with thickness, reshaped in place; nothing is swapped.
- In the reveal `boutique.js` draws the room to a texture and blurs it, then draws the table sharp on top. The table lives on layer `GIFT`; new lights need every layer enabled, new cameras need `GIFT` enabled.
- The marble reflects only layer `GIFT`, at reduced size, from .79 onward.

All of it is modelled in code. Still missing for a photographic result: GLB models of a garden rose, baby's breath, a lidded candle jar and moulded chocolates; a cloth-simulated satin bow; and scanned textures for rigid cardboard, textured label stock, crinkle paper, brushed champagne brass, satin, chocolate and candle wax.
