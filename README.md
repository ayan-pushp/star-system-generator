# Star System Generator

## How to run

The project uses only static files and CDN imports. You must serve `index.html` with a simple local server — opening file:// may break module imports. Example ways:

- Python 3: `python -m http.server 8000` then open `http://localhost:8000`
- Node (http-server): `npx http-server`

Open the page and you will see the star and planets. Default view shows Top View.

## Controls (summary)

- M : Toggle view between **Top View** and **3D View**.
- Click (Top View) : Select planet under mouse (highlights in yellow).
- Space : Toggle motion (revolution) of selected planet.
- Arrow Up / Arrow Down : Increase / decrease speed of selected planet.
- Arrow Left / Arrow Right : Scale selected planet down / up (only while stationary).
- X/x, Y/y, Z/z : Increase / decrease rotation rate about axes (only while stationary).
- A : Add a new planet with its orbit (no overlap).
- Delete : Delete selected planet (minimum 3 planets enforced).
- Mouse drag in 3D View : rotate camera (OrbitControls).

## Notes

- All orbits lie on the x-z plane and are concentric ellipses.
- When a planet is moving its scale resets to original.
- Picking works only in Top View (as required).
- Model files (cube.obj, tetra.obj, octa.obj) are small example models; you can replace them with Blender-exported .obj files.
