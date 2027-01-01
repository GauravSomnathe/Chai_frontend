import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Soft animated noise shader for organic rising steam.
 */
export default function SteamParticles() {
  const matRef = useRef();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#f5eadb') },
    }),
    []
  );

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh position={[0, 1.85, 0]}>
      <planeGeometry args={[1.6, 2.2, 16, 16]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            vUv = uv;
            vec3 pos = position;
            pos.x += sin(pos.y * 3.0 - uTime * 1.4) * 0.08 * uv.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          uniform float uTime;
          uniform vec3 uColor;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }

          void main() {
            vec2 uv = vUv;
            float n = noise(vec2(uv.x * 4.0, uv.y * 3.0 - uTime * 0.65));
            float n2 = noise(vec2(uv.x * 8.0 + 1.5, uv.y * 6.0 - uTime * 1.1));
            float wisp = n * 0.6 + n2 * 0.4;

            float edgeX = smoothstep(0.0, 0.45, uv.x) * smoothstep(1.0, 0.55, uv.x);
            float edgeY = smoothstep(0.0, 0.25, uv.y) * smoothstep(1.0, 0.15, uv.y);
            float alpha = wisp * edgeX * edgeY * 0.28;

            gl_FragColor = vec4(uColor, alpha);
          }
        `}
      />
    </mesh>
  );
}
