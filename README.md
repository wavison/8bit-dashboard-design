# 8-bit Dashboard Design

A design reference and two working examples based on the air-quality dashboard in Weather Station. The examples use simulated readings and run as static files.

## Try the examples

Run this command from the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

- [Dashboard](https://wavison.github.io/dashboard-designs/examples/air-quality/index.html) displays eight sensor channels, selectable charts and 1-, 6- and 24-hour windows. Use the demo states to see how current, stale and unavailable readings look.
- [Sensor Guide](https://wavison.github.io/dashboard-designs/examples/air-quality/sensors.html) shows how longer explanations, source links and reference ranges fit the same design.
- [Themed dashboard](https://wavison.github.io/dashboard-designs/examples/themed-dashboard/) is the same design as a reusable framework with six switchable themes: 8-bit, 90s (Amiga / Blockbuster), Cyberpunk, Fallout, Windows 95 and Windows XP. See [its README](examples/themed-dashboard/README.md) for the token system and how to add a theme.

## The design

| Element | Design choice |
| --- | --- |
| **Palette** | Midnight navy `#101022` behind violet panels `#181932`. Mint `#79F8C6` highlights current status, amber `#FFCC7D` marks stale data and rose `#FF9AAB` marks an unavailable connection. |
| **Typography** | Press Start 2P gives headings, readings and status labels their pixel edges. Monospace body text keeps sentences, units and timestamps easy to scan. |
| **Pixel art** | The banner draws a weather mast, hut and moon on a 176 × 68 canvas and scales the image with hard pixel edges. Scanlines sit inside the art panel so the charts and guide text stay clear. |
| **Layout** | The masthead carries navigation and status. Tiles put the target gas next to its reading and retain the model and pin for maintenance. One chart below follows the selected tile. |
| **Data display** | Tile meters use the full raw ADC range of 0–1023. The selected history chart labels its own vertical scale to show variation. Gaps in the log break the trace. |
| **Feedback** | Text accompanies each status colour. Stale values keep their last-sample timestamp. An unavailable feed shows dashes instead of fabricated zeros. |

## Reuse the pattern

Start with [dashboard.css](examples/air-quality/dashboard.css) for the palette, type and layout. Use [index.html](examples/air-quality/index.html) for the dashboard structure and [sensors.html](examples/air-quality/sensors.html) for the guide layout. [dashboard.js](examples/air-quality/dashboard.js) handles the chart and interactions. [demo-data.js](examples/air-quality/demo-data.js) generates the example readings in the same shape as the original dashboard API.

The reference was adapted from the [Weather Station dashboard](https://github.com/wavison/Weather-Station/tree/47fb8d299102234a2c89ebcf970e3bae72fea50d/dashboard/air-quality). Press Start 2P is distributed under the [SIL Open Font License](examples/air-quality/press-start-2p-OFL.txt).
