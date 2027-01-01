import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import ChaiGlassAssembly from './ChaiGlassAssembly';
import SteamParticles from './SteamParticles';
import IngredientLabels from './IngredientLabels';
import ScrollCameraRig from './ScrollCameraRig';

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export default function ChaiExperience({ scrollState, showLabels, activeIngredient }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    setHasWebGL(isWebGLAvailable());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!hasWebGL || reducedMotion) {
    return (
      <div className="sticky top-0 z-0 flex h-screen w-full flex-col items-center justify-center bg-[#0d0806] px-6 text-center">
        <span className="font-display text-7xl font-bold tracking-tight text-saffron/20 sm:text-9xl">
          CHAI
        </span>
        <p className="mt-4 max-w-md text-sm text-cream/70">
          Artisanal small-batch Assam & whole-spice masala chai, brewed to order.
        </p>
      </div>
    );
  }

  return (
    <div className="sticky top-0 z-0 h-screen w-full">
      <Canvas
        shadows
        dpr={[1, isMobile ? 1.5 : 2]}
        camera={{ position: [0, 0.2, isPortrait ? 7.2 : 5.4], fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <fogExp2 attach="fog" args={['#0d0806', 0.055]} />

        {/* Procedural Environment for glass reflections */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="rect" intensity={2.2} color="#ffd49e" position={[-4, 2, 2]} scale={[6, 3, 1]} />
            <Lightformer form="ring" intensity={1.8} color="#e89b3c" position={[4, 3, -3]} scale={[4, 4, 1]} />
          </group>
        </Environment>

        {/* Low-key lighting + soft front fill + amber rim */}
        <ambientLight intensity={0.25} color="#f5eadb" />
        <pointLight position={[0, 0.5, 4]} intensity={1.2} color="#f5eadb" />
        <spotLight position={[-5, 5, 3]} angle={0.45} penumbra={0.8} intensity={4.5} color="#ffd49e" castShadow />
        <spotLight position={[0, 4, -4.5]} angle={0.5} penumbra={0.9} intensity={6.0} color="#e89b3c" />

        <Suspense fallback={null}>
          <ChaiGlassAssembly scrollState={scrollState} />
          <SteamParticles />
          <Sparkles
            count={isMobile ? 14 : 28}
            scale={[6, 5, 4]}
            size={1.4}
            speed={0.25}
            opacity={0.3}
            color="#e89b3c"
          />
          <IngredientLabels visible={showLabels} activeId={activeIngredient} />
        </Suspense>

        {/* Planar reflection tabletop */}
        <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 28]} />
          <MeshReflectorMaterial
            blur={[300, 100]}
            resolution={512}
            mixBlur={1}
            mixStrength={30}
            roughness={0.35}
            depthScale={1.1}
            color="#0e0806"
            metalness={0.55}
          />
        </mesh>

        <ContactShadows
          position={[0, -1.4, 0]}
          opacity={0.6}
          scale={7}
          blur={2.6}
          far={3}
          color="#000000"
        />
        <ScrollCameraRig scrollState={scrollState} isPortrait={isPortrait} />

        {!isMobile && (
          <EffectComposer>
            <Bloom intensity={0.18} luminanceThreshold={0.85} luminanceSmoothing={0.4} />
            <Vignette eskil={false} offset={0.25} darkness={0.65} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
