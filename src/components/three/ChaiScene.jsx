import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ChaiGlassAssembly, { INGREDIENTS } from './ChaiGlassAssembly';
import SteamParticles from './SteamParticles';
import IngredientLabels from './IngredientLabels';
import ScrollCameraRig from './ScrollCameraRig';

gsap.registerPlugin(ScrollTrigger);

export default function ChaiScene() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const scrollState = useRef({ progress: 0.15, explode: 0 });
  const [showLabels, setShowLabels] = useState(false);
  const [activeIngredient, setActiveIngredient] = useState(null);
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const onResize = () => setIsPortrait(window.innerHeight > window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrollState.current.progress = 0.15 + p * 0.85;

          if (p < 0.25) {
            scrollState.current.explode = 0;
            setShowLabels(false);
            setActiveIngredient(null);
          } else if (p < 0.45) {
            scrollState.current.explode = (p - 0.25) / 0.2;
            setShowLabels(p > 0.35);
            setActiveIngredient(null);
          } else if (p < 0.85) {
            scrollState.current.explode = 1;
            setShowLabels(true);
            const t = (p - 0.45) / 0.4;
            const idx = Math.min(INGREDIENTS.length - 1, Math.floor(t * INGREDIENTS.length));
            setActiveIngredient(INGREDIENTS[idx].id);
          } else {
            scrollState.current.explode = Math.max(0, 1 - (p - 0.85) / 0.15);
            setShowLabels(false);
            setActiveIngredient(null);
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[600vh] bg-[#0d0806]">
      <div className="sticky top-0 h-screen w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.2, isPortrait ? 7.2 : 5.4], fov: 40 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#0d0806']} />
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer form="rect" intensity={2.2} color="#ffd49e" position={[-4, 2, 2]} scale={[6, 3, 1]} />
              <Lightformer form="ring" intensity={1.8} color="#e89b3c" position={[4, 3, -3]} scale={[4, 4, 1]} />
            </group>
          </Environment>

          <ambientLight intensity={0.25} color="#f5eadb" />
          <pointLight position={[0, 0.5, 4]} intensity={1.2} color="#f5eadb" />
          <spotLight position={[-5, 5, 3]} angle={0.45} penumbra={0.8} intensity={4.5} color="#ffd49e" castShadow />
          <spotLight position={[0, 4, -4.5]} angle={0.5} penumbra={0.9} intensity={6.0} color="#e89b3c" />

          <Suspense fallback={null}>
            <ChaiGlassAssembly scrollState={scrollState} />
            <SteamParticles />
            <IngredientLabels visible={showLabels} activeId={activeIngredient} />
          </Suspense>

          <ContactShadows position={[0, -1.4, 0]} opacity={0.55} scale={7} blur={2.6} far={3} color="#000000" />
          <ScrollCameraRig scrollState={scrollState} isPortrait={isPortrait} />

          <EffectComposer>
            <Bloom intensity={0.18} luminanceThreshold={0.85} luminanceSmoothing={0.4} />
            <Vignette eskil={false} offset={0.25} darkness={0.68} />
          </EffectComposer>
        </Canvas>
      </div>
    </section>
  );
}
