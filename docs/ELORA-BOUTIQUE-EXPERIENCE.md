# ELORA boutique prototype

Visit /experience to replay the introduction. The root redirects first-time visitors to the experience and returning visitors to the existing customer homepage. Skip Experience and Explore ELORA set the preference cookie.

## Production assets to replace

- Storefront geometry: refine the stone facade, display windows and brass framing.
- Boutique shell: replace procedural walls, floor, lighting and doors with a coordinated GLB interior.
- Shelf merchandise: see "Shelving and collections" below for the models still missing.
- Preparation table: replace the procedural table with a matching GLB.
- Gift assembly: replace the box, tissue, candle, chocolates, bouquet, greeting card, lid and ribbon with individually pivoted GLB assets. Preserve the item groups and scroll timing.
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
