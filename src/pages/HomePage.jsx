import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';

const ChaiScene = lazy(() => import('../components/three/ChaiScene'));
import { api } from '../services/api';
import { useCartStore } from '../store/useCartStore';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [sceneVisible, setSceneVisible] = useState(false);
  const sceneRef = useRef(null);
  const { items, addItem, updateQuantity } = useCartStore();

  useEffect(() => {
    api
      .getProducts()
      .then((data) => setProducts(data.slice(0, 4)))
      .finally(() => setMenuLoading(false));
  }, []);

  useEffect(() => {
    const element = sceneRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSceneVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.06,
      duration: 1.4,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div
      className="relative bg-[#0d0806]"
      onMouseMove={(e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        setMousePos({ x, y });
      }}
    >
      {/* Hero Section with /videos/chai-pour.mp4 */}
      <section className="relative min-h-[640px] h-[100svh] w-full overflow-hidden">
        <video
          src="/videos/chai-pour.mp4"
          poster="/images/masala-chai.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(event) => {
            event.currentTarget.playbackRate = 0.5;
          }}
          onPlay={(event) => {
            event.currentTarget.playbackRate = 0.5;
          }}
          className="h-full w-full object-cover"
          style={{
            filter: 'brightness(0.78) contrast(1.12) saturate(1.08)',
          }}
        />

        <div className="hero-scrim pointer-events-none absolute inset-0" />

        <div
          className="pointer-events-none absolute left-5 right-5 top-[18vh] sm:left-8 lg:left-[calc((100%-1280px)/2+32px)]"
          style={{
            transform: `translate3d(${(mousePos.x - 50) * -0.25}px, ${
              (mousePos.y - 50) * -0.15
            }px, 0)`,
          }}
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.32em] text-saffron">Mumbai-style cutting chai</p>
          <h1 className="max-w-5xl font-display text-5xl font-semibold leading-[0.88] text-cream sm:text-7xl lg:text-8xl">
            ChaiPe
            <span className="block italic text-saffron">Charcha</span>
          </h1>
        </div>

        <div className="absolute bottom-10 left-5 right-5 flex flex-col items-start sm:left-8 lg:left-[calc((100%-1280px)/2+32px)]">
          <p className="text-xs uppercase tracking-[0.35em] text-saffron">
            चाय पे चर्चा · Chai starting at ₹15
          </p>
          <Link
            to="/menu"
            className="mt-4 rounded-full bg-saffron px-7 py-2.5 text-xs font-semibold uppercase tracking-widest text-espresso transition hover:bg-cream"
          >
            Order Now
          </Link>
          <p className="mt-5 border-l border-saffron/70 pl-3 text-[11px] uppercase tracking-[0.25em] text-cream/60">
            Scroll to explore
          </p>
        </div>
      </section>

      {/* Exploded View 3D Scene */}
      <div ref={sceneRef}>
      {sceneVisible ? (
      <Suspense
        fallback={
          <div className="grid h-screen place-items-center bg-[#0d0806]" role="status" aria-label="Loading chai experience">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-saffron/20 border-t-saffron" />
              <p className="mt-4 text-xs uppercase tracking-[0.25em] text-cream/50">Steeping the 3D experience</p>
            </div>
          </div>
        }
      >
        <ChaiScene />
      </Suspense>
      ) : (
        <div className="grid h-[70vh] place-items-center bg-[#0d0806]" aria-label="Chai experience preview">
          <div className="text-center">
            <div className="mx-auto h-16 w-16 rounded-full border border-saffron/30 bg-saffron/10" />
            <p className="mt-4 text-xs uppercase tracking-[0.25em] text-cream/45">Preparing the ingredients</p>
          </div>
        </div>
      )}
      </div>

      {/* Menu Section directly after ChaiScene */}
      <section className="relative z-10 border-t border-cream/10 bg-[#0d0806] py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl text-cream">
              Garam chai, ₹15 se shuru
            </h2>
            <Link
              to="/menu"
              className="text-xs uppercase tracking-widest text-saffron hover:underline"
            >
              Full Menu →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {menuLoading && [0, 1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse rounded-2xl border border-cream/10 bg-[#1a110c] p-5">
                <div className="aspect-[4/3] rounded-xl bg-cream/10" />
                <div className="mt-5 h-6 w-2/3 rounded bg-cream/10" />
                <div className="mt-3 h-10 rounded bg-cream/[0.06]" />
              </div>
            ))}
            {products.map((product) => {
              const qty = items.find((i) => i._id === product._id)?.quantity || 0;
              return (
                <div
                  key={product._id}
                  className="group flex flex-col justify-between rounded-2xl border border-cream/10 bg-[#1a110c] p-5 transition duration-300 hover:border-saffron/40 hover:shadow-lg hover:shadow-saffron/5"
                >
                  <div>
                    <div className="mb-4 aspect-[4/3] overflow-hidden rounded-xl bg-espresso">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-2xl text-cream">{product.name}</h3>
                      <span className="text-lg font-semibold text-saffron">
                        ₹{product.price}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-cream/70">{product.description}</p>
                  </div>

                  {qty === 0 ? (
                    <button
                      onClick={() => addItem(product, 1)}
                      className="mt-5 w-full rounded-full bg-saffron py-2.5 text-xs font-semibold uppercase tracking-wider text-espresso transition hover:bg-cream"
                    >
                      Add
                    </button>
                  ) : (
                    <div className="mt-5 flex w-full items-center justify-between rounded-full border border-saffron/50 bg-saffron/10 px-4 py-1.5">
                      <button
                        onClick={() => updateQuantity(product._id, qty - 1)}
                        className="px-3 text-lg font-bold text-saffron hover:text-cream"
                      >
                        −
                      </button>
                      <span className="text-sm font-semibold text-cream">{qty}</span>
                      <button
                        onClick={() => updateQuantity(product._id, qty + 1)}
                        className="px-3 text-lg font-bold text-saffron hover:text-cream"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
