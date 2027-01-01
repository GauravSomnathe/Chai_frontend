import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { INGREDIENTS } from './ChaiGlassAssembly';

/**
 * Smooth CatmullRomCurve3 camera path driven by scrollState.current.progress (0 -> 1).
 * Reversible on scroll up, damped for smoothness.
 */
export default function ScrollCameraRig({ scrollState, isPortrait }) {
  const { camera } = useThree();
  const targetLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  const curve = useMemo(() => {
    const z = isPortrait ? 7.2 : 5.4;
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.2, z), // 0%: Front, whole glass ~60% height
      new THREE.Vector3(0, 0.25, z - 0.9), // 20%: Push in
      new THREE.Vector3(3.4, 0.55, 3.4), // 40%: Orbit 45 deg
      new THREE.Vector3(4.2, 1.0, 4.2), // 65%: Exploded view
      new THREE.Vector3(2.8, 1.6, 3.2), // 85%: Ingredient tour
      new THREE.Vector3(0, 0.25, z - 0.4), // 100%: Reassemble
    ]);
  }, [isPortrait]);

  useFrame(({ pointer }, delta) => {
    const p = THREE.MathUtils.clamp(scrollState.current.progress, 0, 1);
    const pt = curve.getPointAt(p);

    // Subtle mouse parallax
    const parallaxX = pointer.x * 0.25;
    const parallaxY = pointer.y * 0.15;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, pt.x + parallaxX, 5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pt.y + parallaxY, 5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pt.z, 5, delta);

    let lookX = 0;
    let lookY = 0;
    if (p >= 0.4 && p < 0.65) {
      lookY = THREE.MathUtils.lerp(0, 0.7, (p - 0.4) / 0.25);
    } else if (p >= 0.65 && p < 0.85) {
      const t = (p - 0.65) / 0.2;
      const idx = Math.min(INGREDIENTS.length - 1, Math.floor(t * INGREDIENTS.length));
      lookY = INGREDIENTS[idx].explodeY;
      // Offset lookAt left so active ingredient sits right of centre
      lookX = isPortrait ? 0 : -0.55;
    } else if (p >= 0.85) {
      lookY = THREE.MathUtils.lerp(INGREDIENTS[INGREDIENTS.length - 1].explodeY, 0, (p - 0.85) / 0.15);
    }

    targetLookAt.set(lookX, lookY, 0);
    currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, targetLookAt.x, 5, delta);
    currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, targetLookAt.y, 5, delta);
    currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, targetLookAt.z, 5, delta);
    camera.lookAt(currentLookAt);
  });

  return null;
}
