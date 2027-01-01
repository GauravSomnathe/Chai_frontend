import { Line } from '@react-three/drei';
import { INGREDIENTS } from './ChaiGlassAssembly';

/**
 * Renders a single thin amber leader line pointing to the active ingredient
 * in 3D space. The text itself is rendered in a fixed, clean HUD panel.
 */
export default function IngredientLabels({ visible, activeId }) {
  if (!visible || !activeId) return null;

  const active = INGREDIENTS.find((i) => i.id === activeId);
  if (!active) return null;

  return (
    <Line
      points={[
        [-1.35, active.explodeY, 0],
        [-0.25, active.explodeY, 0],
      ]}
      color="#e89b3c"
      opacity={0.85}
      transparent
      lineWidth={1.2}
    />
  );
}
