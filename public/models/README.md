# 3D Models Directory (`/public/models`)

The 3D chai assembly currently uses procedural geometry in `src/components/three/ChaiGlassAssembly.jsx`,
so no model files are required in this directory. This avoids requests for missing `.glb` files during
local development and deployment.

If you add GLB models in the future, expected named objects inside `chai-assembly.glb` (or individual files) are:
- `glass`
- `chai_liquid`
- `milk`
- `tea_leaves`
- `cardamom`
- `ginger`
- `cinnamon`
- `cloves`
- `sugar`
