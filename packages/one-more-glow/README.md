# One More Glow

Draw vector lines, points, curves and segment text in a browser app. One More
Glow sends drawing commands to a renderer; it does not manage a game's objects,
animation or input.

## Get started: draw a line

This example assumes your app has a canvas in the page. The renderer needs a
WebGL2 context from that canvas.

```ts
import { createWebGL2Renderer } from "one-more-glow";

const canvas = document.querySelector("canvas");
if (!canvas) throw new Error("Canvas not found");

const gl = canvas.getContext("webgl2");
if (!gl) throw new Error("WebGL2 is not available");

const drawing = createWebGL2Renderer(gl);

function drawFrame() {
  drawing.beginFrame();
  drawing.setColor([0.3, 0.9, 1]);
  drawing.moveTo(-20, 0);
  drawing.lineTo(20, 0);
  drawing.endFrame();
}

drawFrame();
```

This draws a cyan horizontal line through the logical origin.
Call `drawFrame` again when your app needs to draw another frame. Coordinates
are logical display units; the renderer maps them to the canvas.

## Common tasks

### Change the beam and glow

After creating the renderer as in the first example, set its display profile
before drawing. Start with the defaults and change only the value you need:

```ts
import { DEFAULT_DISPLAY_PROFILE } from "one-more-glow";

drawing.setDisplayProfile({ ...DEFAULT_DISPLAY_PROFILE, glowStrength: 0.5 });
```

### Draw and measure text

After creating the renderer as in the first example, draw text through the same
drawing context as lines. The `y` value is the text baseline; `height` sets the
uppercase letter height.

```ts
import { drawText, measureText } from "one-more-glow";

const options = { font: "segment22", height: 24, spacing: "kerned" } as const;
const metrics = measureText("Player 1", options);
drawText(drawing, "Player 1", 0, 0, options);
```

`metrics.width` gives the distance to the next text start.
Use `segment16` for its uppercase design; it converts ASCII lowercase letters
automatically. Spacing is fixed unless you set `spacing: "kerned"`.

## API at a glance

- `createWebGL2Renderer(gl)` creates the current browser renderer.
- `DrawingContext` defines frame, colour, intensity, transform, line and point
  operations without exposing WebGL types.
- `drawPolyline`, `drawPolygonOutline`, `drawCircle`, `drawEllipse` and arc
  helpers draw common shapes through a `DrawingContext`.
- `drawText` draws segment text; `measureText` returns its width, ascent and
  descent.
- `setDisplayProfile` changes line width, point radius, glow strength and glow
  spread for later frames.

The [specification index](docs/specs/SPEC.md) links to the full drawing,
geometry, transformation, viewport and text contracts.

## Why drawing is separate from WebGL

Apps submit drawing commands through `DrawingContext`. The WebGL2 renderer
turns those commands into pixels. Keeping the drawing contract independent
means drawing code does not need to know which renderer displays it. Apps still
own the WebGL context, canvas setup and frame timing.

## Build and check in this workspace

Run these commands from the repository root:

```sh
npm run build --workspace=one-more-glow
npm run check --workspace=one-more-glow
npm run test --workspace=one-more-glow
```
