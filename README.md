# Duskrail

An endless pixel-art railway for the corner of your screen. Take the evening train through Ember Valley, ride into a shower of petals, or look for the whale above Frost Peak.

![The sunset train crossing Ember Valley](postcard.png)

## On board

| Control | Action |
| --- | --- |
| ← / → | Step through 405 named routes |
| R | Pick another route at random |
| T | Cycle sunset, dawn, daylight, midnight and aurora |
| Space | Pause or resume |
| M | Switch on the rails and wind |
| C | Download the frame as a PNG without controls |
| H | Hide or show the controls |

Tap the sky for a shooting star. Tap the engine to release steam and, with sound on, hear its whistle. A link like `?route=2&sky=Aurora` returns to the start of that ride. The train waits at the station if your system prefers reduced motion.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

`npm test` runs the route, noise, link and scrolling checks. `npm run build` type-checks the project and writes a static site to `dist/`. Serve that directory with `npm run preview` or any static host.

## Under the tracks

The artwork is drawn in TypeScript with Canvas 2D. Each route number seeds the mountain profiles, settlements, clouds and vegetation. The ridges and forest travel at different speeds, keeping only the visible 256-pixel tiles. The lake samples rows of the landscape in reverse and shifts them with the waves.

The engine, passing scenery, weather and sky creatures share a clock, so pausing also freezes the water and the connecting rods. Web Audio synthesizes rail joints, low wind and the whistle locally. No audio files or remote services are required.

The build bundles Jersey 10 and Silkscreen via Fontsource, together with their SIL Open Font License notices.
