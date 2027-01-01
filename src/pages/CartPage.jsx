import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  return (
    <div className="min-h-screen bg-[#0d0806] pt-28 pb-20 px-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="font-display text-4xl text-cream">Your Cart</h1>

        {items.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-cream/10 p-12 text-center">
            <p className="text-cream/60">Your cart is empty.</p>
            <Link
              to="/menu"
              className="mt-6 inline-block rounded-full bg-saffron px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-cream/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                  <div>
                    <h2 className="font-display text-xl text-cream">{item.name}</h2>
                    <p className="text-xs text-saffron">₹{item.price}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-full border border-cream/20">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="px-3 py-1 text-cream/80 hover:text-saffron"
                    >
                      −
                    </button>
                    <span className="px-3 text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="px-3 py-1 text-cream/80 hover:text-saffron"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item._id)}
                    className="text-cream/40 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="mt-8 flex flex-col items-end justify-between gap-4 rounded-2xl border border-cream/10 bg-white/[0.02] p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs uppercase tracking-widest text-cream/50">Subtotal</p>
                <p className="font-display text-3xl text-saffron">₹{subtotal}</p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={clearCart}
                  className="text-xs uppercase tracking-widest text-cream/50 hover:text-red-400"
                >
                  Clear
                </button>
                <Link
                  to="/checkout"
                  className="rounded-full bg-saffron px-8 py-3 text-xs font-semibold uppercase tracking-widest text-espresso transition hover:bg-cream"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
