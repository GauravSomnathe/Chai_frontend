import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useCartStore } from '../store/useCartStore';
import { trackEvent } from '../services/analytics';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getSubtotal, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pincode: '',
  });

  const subtotal = getSubtotal();
  const deliveryFee = subtotal >= 150 ? 0 : subtotal > 0 ? 30 : 0;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    setError('');

    try {
      if (items.some((item) => !/^[a-f\d]{24}$/i.test(item._id || ''))) {
        clearCart();
        throw new Error('Your cart had outdated items and has been cleared. Please add the available menu items again.');
      }

      const orderPayload = {
        customer: {
          name: form.name,
          phone: form.phone,
          address: form.address,
          email: form.email || 'guest@chaipecharcha.in',
          city: form.city,
          pincode: form.pincode,
        },
        items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
        paymentMethod,
      };

      const order = await api.createOrder(orderPayload);

      if (paymentMethod === 'cod') {
        trackEvent('order_completed', { orderNumber: order.orderNumber, paymentMethod: 'cod', total });
        clearCart();
        navigate(`/track?order=${order.orderNumber}`);
        return;
      }

      const rzpData = await api.createRazorpayOrder(order._id);
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || rzpData.keyId,
        amount: rzpData.amount,
        currency: rzpData.currency,
        name: 'ChaiPeCharcha',
        description: `Order #${order.orderNumber}`,
        order_id: rzpData.razorpayOrderId,
        handler: async (response) => {
          await api.verifyRazorpayPayment({
            orderId: order._id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          trackEvent('order_completed', { orderNumber: order.orderNumber, paymentMethod: 'razorpay', total });
          clearCart();
          navigate(`/track?order=${order.orderNumber}`);
        },
        prefill: {
          name: form.name,
          contact: form.phone,
        },
        theme: { color: '#e89b3c' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0806] pt-28 pb-20 px-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="font-display text-4xl text-cream">Checkout</h1>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="space-y-4 md:col-span-2">
            <input
              required
              autoComplete="name"
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
            />
            <input
              required
              type="tel"
              inputMode="tel"
              pattern="[0-9]{10}"
              title="Enter a 10-digit phone number"
              autoComplete="tel"
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
            />
            <input
              required
              type="email"
              autoComplete="email"
              placeholder="Email (optional)"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
            />
            <textarea
              required
              rows="3"
              autoComplete="street-address"
              placeholder="Delivery Address or Table Number"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full resize-none rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                autoComplete="address-level2"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
              />
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                title="Enter a 6-digit PIN code"
                autoComplete="postal-code"
                placeholder="PIN Code"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
              />
            </div>

            <div className="pt-4">
              <p className="text-xs uppercase tracking-widest text-cream/60">
                Payment
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`rounded-xl border p-4 text-left text-sm transition ${
                    paymentMethod === 'razorpay'
                      ? 'border-saffron bg-saffron/10 text-saffron'
                      : 'border-cream/15 text-cream/70'
                  }`}
                >
                  UPI (Razorpay)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`rounded-xl border p-4 text-left text-sm transition ${
                    paymentMethod === 'cod'
                      ? 'border-saffron bg-saffron/10 text-saffron'
                      : 'border-cream/15 text-cream/70'
                  }`}
                >
                  Cash
                </button>
              </div>
            </div>
          </div>

          <div className="h-fit rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
            <h2 className="font-display text-2xl text-cream">Summary</h2>
            <div className="mt-4 space-y-2 text-sm text-cream/70">
              {items.map((i) => (
                <div key={i._id} className="flex justify-between">
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <span>₹{i.price * i.quantity}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 border-t border-cream/10 pt-4 text-sm">
              <div className="flex justify-between text-cream/60"><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between text-cream/60"><span>Delivery</span><span>{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span></div>
              <div className="flex justify-between pt-2 font-semibold text-saffron"><span>Total</span><span>₹{total}</span></div>
            </div>
            <p className="mt-3 text-xs text-cream/45">Free delivery on orders of ₹150 or more.</p>
            <button
              disabled={loading || items.length === 0}
              type="submit"
              className="mt-6 w-full rounded-full bg-saffron py-3 text-xs font-semibold uppercase tracking-widest text-espresso transition hover:bg-cream disabled:opacity-40"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
