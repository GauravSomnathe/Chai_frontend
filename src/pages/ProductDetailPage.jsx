import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../services/api';
import { useCartStore } from '../store/useCartStore';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getProduct(id)
      .then(setProduct)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0806] pt-32 px-6 text-center text-cream/60" role="status">
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#0d0806] pt-32 px-6 text-center">
        <h1 className="font-display text-4xl text-cream">This chai is not on the menu.</h1>
        <p className="mt-3 text-sm text-cream/60">{error || 'Product not found.'}</p>
        <Link to="/menu" className="mt-6 inline-block rounded-full bg-saffron px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso">
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0806] pt-28 pb-20 px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-cream/60 hover:text-saffron"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Menu
        </Link>

        <div className="mt-8 grid gap-12 md:grid-cols-2">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-cream/10 bg-espresso">
            <div className="absolute inset-0 grid place-items-center text-xs uppercase tracking-[0.2em] text-cream/35">
              Freshly brewed
            </div>
            <img
              src={product.image}
              alt={product.name}
              onError={(event) => event.currentTarget.remove()}
              className="relative h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-xs uppercase tracking-[0.25em] text-saffron">
              {product.category}
            </span>
            <h1 className="mt-2 font-display text-4xl text-cream">{product.name}</h1>
            <p className="mt-2 text-2xl font-semibold text-saffron">₹{product.price}</p>
            <p className="mt-4 text-sm leading-relaxed text-cream/75">
              {product.description}
            </p>

            {product.spiceNotes?.length > 0 && (
              <div className="mt-6">
                <p className="text-xs uppercase tracking-widest text-cream/50">
                  Tasting &amp; Spice Notes
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.spiceNotes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-saffron/30 bg-saffron/10 px-3 py-1 text-xs text-saffron"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center rounded-full border border-cream/20">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-4 py-2 text-cream/80 hover:text-saffron"
                >
                  −
                </button>
                <span className="px-3 text-sm">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock || 20, q + 1))}
                  className="px-4 py-2 text-cream/80 hover:text-saffron"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => addItem(product, qty)}
                className="flex-1 rounded-full bg-saffron py-3 text-xs font-semibold uppercase tracking-widest text-espresso transition hover:bg-cream"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
