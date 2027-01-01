import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useCartStore } from '../store/useCartStore';
import { trackEvent } from '../services/analytics';

export default function MenuPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const { items, addItem, updateQuantity } = useCartStore();

  useEffect(() => {
    api
      .getProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const getQty = (id) => items.find((i) => i._id === id)?.quantity || 0;
  const categories = ['All', 'Masala Blends', 'Ginger', 'Cardamom', 'Cold Chai', 'Snacks'];
  const visibleProducts = products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const needle = search.trim().toLowerCase();
    const matchesSearch = !needle || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(needle);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#0d0806] px-5 pb-20 pt-28 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-6 border-b border-cream/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-saffron">ChaiPeCharcha</p>
            <h1 className="mt-3 font-display text-5xl leading-none text-cream sm:text-6xl">Today&apos;s Menu</h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream/65">
              Kadak brews, fresh spices, and a little conversation in every cup.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-widest">
            <span className="rounded-full border border-saffron/40 bg-saffron/10 px-4 py-2 text-saffron">Hot</span>
            <span className="rounded-full border border-cream/15 px-4 py-2 text-cream/60">Fresh Daily</span>
          </div>
        </div>

        {!loading && (
          <div className="mt-8 space-y-4">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your chai"
              className="w-full rounded-full border border-cream/15 bg-white/[0.03] px-5 py-3 text-sm text-cream outline-none placeholder:text-cream/35 focus:border-saffron sm:max-w-md"
            />
            <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Menu categories">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-widest transition ${
                    category === item
                      ? 'border-saffron bg-saffron text-espresso'
                      : 'border-cream/15 text-cream/60 hover:border-saffron/50 hover:text-saffron'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2" aria-label="Loading menu">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
                <div className="aspect-[4/3] rounded-xl bg-cream/10" />
                <div className="mt-5 h-6 w-1/2 rounded bg-cream/10" />
                <div className="mt-3 h-12 rounded bg-cream/[0.06]" />
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-cream/10 px-6 py-16 text-center">
            <p className="font-display text-3xl text-cream">The kettle is warming up.</p>
            <p className="mt-2 text-sm text-cream/60">Try another search or category.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {visibleProducts.map((product) => {
              const qty = getQty(product._id);
              return (
                <div
                  key={product._id}
                  className="menu-card group flex flex-col justify-between overflow-hidden border-y border-cream/10 bg-[#16100d] p-5 transition duration-300 hover:-translate-y-1 hover:border-saffron/50 hover:bg-[#1b120e] sm:rounded-lg sm:border"
                >
                  <div>
                    <div className="relative mb-5 aspect-[4/3] overflow-hidden rounded-xl bg-espresso">
                      <div className="absolute inset-0 grid place-items-center text-center text-[10px] uppercase tracking-[0.2em] text-cream/35">
                        Freshly brewed
                      </div>
                      <div className="absolute left-3 top-3 z-10 rounded-full bg-espresso/75 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-widest text-cream backdrop-blur-md">
                        {product.weight || 'Fresh cup'}
                      </div>
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        onError={(event) => event.currentTarget.remove()}
                        className="relative h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="font-display text-2xl text-cream">{product.name}</h2>
                      <span className="text-lg font-semibold text-saffron">
                        ₹{product.price}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-cream/70">{product.description}</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    {qty === 0 ? (
                      <button
                        onClick={() => {
                          addItem(product, 1);
                          trackEvent('add_to_cart', { productId: product._id, name: product.name, price: product.price });
                        }}
                        className="w-full rounded-full bg-saffron py-3 text-xs font-semibold uppercase tracking-wider text-espresso transition duration-300 hover:bg-cream hover:shadow-lg hover:shadow-saffron/10 active:scale-[0.98]"
                      >
                        Add
                      </button>
                    ) : (
                      <div className="flex w-full items-center justify-between rounded-full border border-saffron/50 bg-saffron/10 px-4 py-1.5">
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
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
