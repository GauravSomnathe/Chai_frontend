import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async (num) => {
    if (!num) return;
    setError('');
    try {
      const data = await api.trackOrder(num);
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setError(err.message || 'Order not found');
    }
  };

  useEffect(() => {
    const initial = searchParams.get('order');
    if (initial) handleTrack(initial);
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-[#0d0806] pt-28 pb-20 px-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-4xl text-cream">Track Your Order</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack(orderNumber);
          }}
          className="mt-6 flex gap-3"
        >
          <input
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Enter Order Number (e.g. CHAI-1001)"
            className="flex-1 rounded-full border border-cream/20 bg-white/[0.03] px-5 py-3 text-sm text-cream outline-none focus:border-saffron"
          />
          <button
            type="submit"
            className="rounded-full bg-saffron px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso"
          >
            Track
          </button>
        </form>

        {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

        {order && (
          <div className="mt-8 rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-cream/50">Order</p>
                <p className="font-display text-2xl text-saffron">{order.orderNumber}</p>
              </div>
              <div className="text-right">
                <span className="rounded-full border border-saffron/40 bg-saffron/10 px-3 py-1 text-xs uppercase tracking-wider text-saffron">
                  {order.status}
                </span>
                <p className="mt-1 text-xs text-cream/60">
                  Payment: {order.paymentStatus} ({order.paymentMethod.toUpperCase()})
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-cream/10 pt-4 space-y-2 text-sm text-cream/80">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
              <div className="border-t border-cream/10 pt-3 flex justify-between font-semibold text-saffron">
                <span>Total</span>
                <span>₹{order.totalAmount}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
