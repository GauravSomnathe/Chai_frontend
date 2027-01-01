import { useRef } from 'react';
import { Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Full-bleed "CHAI" typography placed inside the 3D scene behind the glass
 * so the glass sits in front of the letters and occludes part of them.
 * During 0-20% scroll, the letters move apart as the camera pushes in.
 */
export default function HeroTypography3D({ scrollState }) {
  const { viewport } = useThree();
  const leftRef = useRef();
  const rightRef = useRef();
  const isPortrait = viewport.width < viewport.height;
  const fontSize = isPortrait ? viewport.width * 0.34 : viewport.width * 0.28;
  const baseOffset = fontSize * 0.62;

  useFrame((_, delta) => {
    const p = scrollState?.current?.progress ?? 0;
    const split = THREE.MathUtils.clamp(p / 0.2, 0, 1);
    const spread = split * (isPortrait ? 1.8 : 2.8);

    if (leftRef.current) {
      leftRef.current.position.x = THREE.MathUtils.damp(
        leftRef.current.position.x,
        -baseOffset - spread,
        6,
        delta
      );
    }
    if (rightRef.current) {
      rightRef.current.position.x = THREE.MathUtils.damp(
        rightRef.current.position.x,
        baseOffset + spread,
        6,
        delta
      );
    }
  });

  return (
    <group position={[0, 0.1, -1.8]}>
      <Text
        ref={leftRef}
        position={[-baseOffset, 0, 0]}
        fontSize={fontSize}
        letterSpacing={-0.04}
        color="#e89b3c"
        fillOpacity={0.24}
        anchorX="center"
        anchorY="middle"
      >
        CH
      </Text>
      <Text
        ref={rightRef}
        position={[baseOffset, 0, 0]}
        fontSize={fontSize}
        letterSpacing={-0.04}
        color="#e89b3c"
        fillOpacity={0.24}
        anchorX="center"
        anchorY="middle"
      >
        AI
      </Text>
    </group>
  );
}
