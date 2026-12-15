# Mount Nebo Ridge Run

Drive a front-wheel-drive hot hatch from Walkabout Creek to the Jollys Lookout turn-off, or turn a GPS track into your own stage. The full 15.78 km course has four sectors, dry and wet conditions, three camera views and optional steering assist.

## Play offline

Download the repository ZIP from **Code → Download ZIP**, extract it and open **index.html** in Chrome, Edge or Firefox. The game includes its own graphics, sound and route data. No server, installation or API key is required.

Choose **Start drive** for the full run. Open **Stage map** to practise a sector or change the conditions. A live G-meter and minimap are visible while driving.

| Action | Keyboard |
| --- | --- |
| Accelerate / brake | W / S or ↑ / ↓ |
| Steer | A / D or ← / → |
| Change camera | C |
| Recover | R |
| Pause / resume | Esc or P |
| Toggle audio | M |
| Fullscreen | F |

Touch and gamepad controls are also available.

## Build a stage from a route

1. Choose **Import your route**. Drop in a GPX, GeoJSON, KML or CSV file, or paste a coordinate list. Use **Try Mount Nebo** to preview the built-in data.
2. Check the map, coordinate order and elevation profile. Choose a segment if the file contains several. Adjust bend smoothing or reverse the direction.
3. Select **Create game map** and start driving. Use **Export route** to save GeoJSON or **Export game** to package the active route in a playable HTML file.

Plain lists default to latitude, longitude and optional elevation in metres. GeoJSON and KML use longitude first. Supply a track with points along the road. A directions URL or two endpoints alone cannot capture the bends. Routes without elevation data are flat. The importer accepts up to 12 MB, 100,000 points and routes from 40 m to 200 km.

### Route privacy

The game processes imports on your device. It can save the five most recent routes, settings and best times in browser storage. Clear site data to remove locally stored routes. Exports include the selected route name, coordinates and any supplied elevation or attribution. Check both ends of a personal track and remove sensitive locations before sharing it. Keep personal tracks in the ignored `imports/` folder.

## Develop

The playable file is bundled from the game modules in `src/` and course data in `maps/`. The build uses the Python standard library. The automated tests use Node.js built-in modules. Run these commands from the repository root using Python 3.11 and Node.js 20 or newer.

```sh
python build.py
node tests/routes.cjs
node tests/driving.cjs
```

For the browser checks, run `python build.py --test-page` and open `browser-tests.html` in a separate browser profile. To regenerate the default course samples from the bundled GeoJSON, run `python tools/sample_course.py` before building.

## Course data and credits

The built-in road geometry is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Routing via OSRM (FOSSGIS). The elevation profile uses [BRouter](https://brouter.de/brouter-web/) samples.

The built-in map smooths 418 road points and 201 elevation samples. Scenery, road width, handling and tyre grip are simulated. In-game speeds and G readings cannot predict safe cornering speeds or available grip on real roads.
