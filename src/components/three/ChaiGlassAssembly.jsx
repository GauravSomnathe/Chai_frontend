import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

export const INGREDIENTS = [
  { id: 'glass', name: 'Cutting-Chai Glass', hindi: 'गिलास', shortDesc: 'Fluted heavy-base tumbler', baseY: 0, explodeY: -2.2 },
  { id: 'chai_liquid', name: 'Assam Chai', hindi: 'असम चाय', shortDesc: 'Creamy amber second-flush brew', baseY: -0.05, explodeY: -1.2 },
  { id: 'tea_leaves', name: 'CTC Tea Leaves', hindi: 'चाय पत्ती', shortDesc: 'Sun-dried Assam granules', baseY: 0.0, explodeY: -0.2 },
  { id: 'cardamom', name: 'Green Cardamom', hindi: 'इलायची', shortDesc: 'Crushed Idukki pods', baseY: 0.1, explodeY: 0.7 },
  { id: 'ginger', name: 'Fresh Ginger', hindi: 'अदरक', shortDesc: 'Warm, zesty grated root', baseY: 0.08, explodeY: 1.5 },
  { id: 'cinnamon', name: 'Ceylon Cinnamon', hindi: 'दालचीनी', shortDesc: 'Rolled sweet bark quill', baseY: 0.12, explodeY: 2.3 },
  { id: 'cloves', name: 'Whole Cloves', hindi: 'लौंग', shortDesc: 'Aromatic spiced buds', baseY: 0.05, explodeY: 3.0 },
  { id: 'sugar', name: 'Cane Jaggery', hindi: 'गुड़', shortDesc: 'Caramelized unrefined sweetness', baseY: -0.1, explodeY: 3.7 },
];

function ProceduralIngredient({ id }) {
  if (id === 'tea_leaves') {
    const positions = [
      [-0.3, 0, 0], [-0.15, 0.13, 0.12], [0.02, -0.04, 0.18],
      [0.21, 0.12, 0.06], [0.32, -0.1, -0.08], [0.08, 0.24, -0.12],
      [-0.18, -0.19, -0.1], [-0.34, 0.11, -0.16], [0.25, 0.22, -0.13],
    ];
    return (
      <group>
        {positions.map((position, index) => (
          <mesh key={index} position={position} rotation={[index * 0.7, index * 0.4, index * 0.3]}>
            <dodecahedronGeometry args={[0.095, 0]} />
            <meshStandardMaterial color={index % 2 ? '#392016' : '#59301a'} roughness={0.9} />
          </mesh>
        ))}
      </group>
    );
  }

  if (id === 'cardamom') {
    return (
      <group>
        {[
          [-0.2, 0, 0, -0.3],
          [0.12, 0.08, 0.08, 0.45],
          [0.28, -0.12, -0.08, -0.65],
        ].map(([x, y, z, angle], index) => (
          <mesh key={index} position={[x, y, z]} rotation={[0, 0, angle]} scale={[0.16, 0.38, 0.14]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color={index % 2 ? '#72813c' : '#87944b'} roughness={0.78} />
          </mesh>
        ))}
      </group>
    );
  }

  if (id === 'ginger') {
    return (
      <group>
        {[
          [-0.2, 0, 0, 0.22, 0.16, 0.18],
          [0.02, 0.12, 0.03, 0.2, 0.17, 0.16],
          [0.22, -0.03, -0.02, 0.23, 0.15, 0.17],
          [-0.08, -0.17, 0.04, 0.18, 0.15, 0.16],
        ].map(([x, y, z, sx, sy, sz], index) => (
          <mesh key={index} position={[x, y, z]} scale={[sx, sy, sz]} rotation={[0.2, index * 0.6, index * 0.4]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color={index % 2 ? '#bd8745' : '#d4a15b'} roughness={0.72} />
          </mesh>
        ))}
      </group>
    );
  }

  if (id === 'cinnamon') {
    return (
      <group>
        {[-0.22, 0.02, 0.25].map((x, index) => (
          <group key={index} position={[x, (index - 1) * 0.08, (index - 1) * 0.06]} rotation={[0.15, index * 0.28, Math.PI / 2 + (index - 1) * 0.12]}>
            <mesh>
              <cylinderGeometry args={[0.085, 0.11, 0.95, 12]} />
              <meshStandardMaterial color={index % 2 ? '#9a5428' : '#b66d36'} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (id === 'cloves') {
    return (
      <group>
        {[
          [-0.2, 0.04, 0, -0.35],
          [0.02, 0, 0.1, 0.25],
          [0.22, -0.05, -0.06, -0.1],
          [-0.04, 0.2, -0.12, 0.55],
        ].map(([x, y, z, angle], index) => (
          <group key={index} position={[x, y, z]} rotation={[0, 0, angle]}>
            <mesh position={[0, -0.12, 0]}>
              <cylinderGeometry args={[0.025, 0.04, 0.3, 8]} />
              <meshStandardMaterial color="#694022" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.05, 0]} scale={[0.1, 0.12, 0.1]}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshStandardMaterial color="#4b2a1c" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (id === 'sugar') {
    return (
      <group>
        {[
          [-0.2, 0.02, 0, 0.1],
          [0.02, 0.12, 0.05, -0.15],
          [0.22, -0.02, -0.06, 0.18],
          [-0.08, -0.18, -0.04, -0.08],
          [0.12, -0.2, 0.1, 0.22],
        ].map(([x, y, z, angle], index) => (
          <mesh key={index} position={[x, y, z]} rotation={[angle, angle * 0.6, angle]} scale={index % 2 ? 0.15 : 0.18}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={index % 2 ? '#d9b16c' : '#c99b54'} roughness={0.72} />
          </mesh>
        ))}
      </group>
    );
  }

  return null;
}

export default function ChaiGlassAssembly({ scrollState }) {
  const rootRef = useRef();
  const partRefs = useRef({});

  const glassGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.1),
      new THREE.Vector2(0.55, -1.1),
      new THREE.Vector2(0.58, -0.95),
      new THREE.Vector2(0.52, -0.9),
      new THREE.Vector2(0.65, 0.2),
      new THREE.Vector2(0.78, 1.05),
      new THREE.Vector2(0.82, 1.12),
      new THREE.Vector2(0.77, 1.12),
      new THREE.Vector2(0.73, 1.03),
      new THREE.Vector2(0.6, 0.2),
      new THREE.Vector2(0.48, -0.84),
      new THREE.Vector2(0.0, -0.84),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const liquidGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.83),
      new THREE.Vector2(0.47, -0.83),
      new THREE.Vector2(0.59, 0.18),
      new THREE.Vector2(0.67, 0.55),
      new THREE.Vector2(0.52, 0.52),
      new THREE.Vector2(0.0, 0.5),
    ];
    return new THREE.LatheGeometry(pts, 40);
  }, []);

  useFrame((_, delta) => {
    const state = scrollState.current;
    if (rootRef.current) {
      const show = state.progress > 0.12;
      rootRef.current.visible = show;
      const idleSpeed = 0.22 * (1 - state.explode);
      rootRef.current.rotation.y += delta * idleSpeed;
    }

    INGREDIENTS.forEach((item) => {
      const obj = partRefs.current[item.id];
      if (!obj) return;
      const targetY = THREE.MathUtils.lerp(item.baseY, item.explodeY, state.explode);
      obj.position.y = THREE.MathUtils.damp(obj.position.y, targetY, 6, delta);
    });
  });

  return (
    <group ref={rootRef} name="chai_assembly" position={[0, -0.15, 0]}>
      {/* Clear Cutting-Chai Glass */}
      <group ref={(el) => (partRefs.current.glass = el)}>
        <mesh geometry={glassGeometry} castShadow receiveShadow>
          <MeshTransmissionMaterial
            backside
            samples={6}
            thickness={0.3}
            roughness={0.04}
            ior={1.52}
            chromaticAberration={0.02}
            color="#ffffff"
          />
        </mesh>
      </group>

      {/* Amber Chai Liquid */}
      <mesh ref={(el) => (partRefs.current.chai_liquid = el)} geometry={liquidGeometry}>
        <meshStandardMaterial color="#c8783a" roughness={0.18} metalness={0.05} />
      </mesh>

      {/* GLB Ingredients */}
      {INGREDIENTS.filter((item) => item.id !== 'glass' && item.id !== 'chai_liquid').map((item) => (
        <group key={item.id} ref={(el) => (partRefs.current[item.id] = el)}>
          <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.3}>
            <ProceduralIngredient id={item.id} />
          </Float>
        </group>
      ))}
    </group>
  );
}
