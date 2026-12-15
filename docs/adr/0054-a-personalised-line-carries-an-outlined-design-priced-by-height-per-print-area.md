---
status: accepted
---

# A personalised line carries an outlined design priced by height per print area

Members may personalise clothing in the club's store (CONTEXT.md **Clothing**, RFC 0020): from a
**print template** (group or own logo, name, number) or in a free plot designer. The Kleiderwart
cuts the result from **plot foil** and presses it, so she needs a cut file in real millimetres,
and the member needs a price before she orders. Decided by Florian 2026-12-15: the price goes by
the height of the print, per cm, and members may upload their own logo.

## The decision

- **A design is a document of layers per print area.** A `ClothingDesign` holds, per **print
  area** of the article, its layers — text, logo, shape — each with a transform in mm, a foil, and
  for text its font and the text. A template design only fills the template's slots; a free design
  places layers anywhere inside the print areas, front and back.
- **Fonts are named, from a fixed list.** The plot fonts are a code list of four OFL fonts —
  *Block* = Anton, *Klar* = Archivo Black, *Klassik* = Bitter Bold, *Schrift* = Pacifico — so every
  device and the plot room draw the same letters.
- **The client outlines the text.** When the design is saved, the app turns each text layer into
  its outline path with the font (opentype.js); the design stores the path alongside the text. The
  cut file is built from paths, never from a font the server would have to render.
- **The server measures and prices.** It parses the stored paths' bounds, checks every layer lies
  inside its print area and the area's maximum size, and computes each area's height. The price is
  a club-wide **print rate in cents per cm of height** per print area: rate × height, rounded up to
  whole cm. The server computes it (a quote endpoint for the live preview) and freezes it on the
  order line, like the unit price.
- **Plot files come from the server.** Per line and print area it writes an SVG in real mm with one
  group per foil; raster logos are marked *Druck* and never auto-traced. Files download per line,
  per order, or for a batch order as a ZIP.
- **Own logos are allowed.** SVG is sanitised and stored as data, as the session logo is
  ([ADR-0012](0012-the-motto-stage-is-code-the-session-logo-is-data.md)); PNG/JPEG/WebP goes
  through the media pipeline. A logo is hidden, never deleted, so designs keep it.

## Considered and rejected

- **Server-side outlining**: it needs a font-rendering library on the server, with an open licence
  question. The client already has the font to draw the preview.
- **A flat price per print, or by area (width × height)**: the club ruled a price per cm of
  height (2026-12-15) — one number a member can follow on the preview as she scales a layer.
- **Trusting the client's price**: the price is money; the server computes it from the paths it
  stores.
- **Auto-tracing raster logos**: unpredictable quality on a garment that cannot be undone. They
  print as print-and-cut, or the Kleiderwart traces them by hand.
- **Free fonts or uploaded fonts**: licences unknown, and a font the plot room lacks cannot be cut.

## Consequences

- The server trusts the device for glyph shapes: it checks bounds and area, not that the path is
  the letter typed. A broken path only spoils that member's order.
- Changing the print rate reaches only lines ordered afterwards; frozen prices stay.
- The four font files and opentype.js become part of the club app bundle.
