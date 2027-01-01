import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

const STATUSES = ['placed', 'brewing', 'shipped', 'delivered', 'cancelled'];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { token, logout } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!token) {
      navigate('/admin');
      return;
    }
    Promise.all([api.getAdminOrders(), api.getAdminStats(), api.getProducts()])
      .then(([ordersData, statsData, productsData]) => {
        setOrders(ordersData);
        setStats(statsData);
        setProducts(productsData);
      })
      .catch(() => {
        logout();
        navigate('/admin');
      });
  }, [token, navigate, logout]);

  const handleStatusChange = async (orderId, status) => {
    try {
      const updated = await api.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((order) => (order._id === orderId ? updated : order)));
    } catch (error) {
      window.alert(error.message || 'Could not update order status');
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const todaysOrders = orders.filter((o) => o.createdAt?.slice(0, 10) === today);
  const todaysTotal = todaysOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const visibleOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const needle = search.trim().toLowerCase();
    const matchesSearch = !needle || `${order.orderNumber} ${order.customer?.name} ${order.customer?.phone}`.toLowerCase().includes(needle);
    return matchesStatus && matchesSearch;
  });
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(visibleOrders.length / pageSize));
  const pagedOrders = visibleOrders.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="min-h-screen bg-[#0d0806] pt-28 pb-20 px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-saffron">ChaiPeCharcha</p>
            <h1 className="mt-1 font-display text-4xl text-cream">Today&apos;s Orders</h1>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/admin');
            }}
            className="rounded-full border border-cream/20 px-5 py-2 text-xs uppercase tracking-widest text-cream/70 hover:border-saffron hover:text-saffron"
          >
            Logout
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
            <p className="text-xs uppercase tracking-widest text-cream/50">
              Today&apos;s Orders
            </p>
            <p className="mt-2 font-display text-3xl text-saffron">{todaysOrders.length}</p>
          </div>
          <div className="rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
            <p className="text-xs uppercase tracking-widest text-cream/50">Today&apos;s Total</p>
            <p className="mt-2 font-display text-3xl text-saffron">₹{todaysTotal}</p>
          </div>
          <div className="rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
            <p className="text-xs uppercase tracking-widest text-cream/50">Total Revenue</p>
            <p className="mt-2 font-display text-3xl text-saffron">₹{stats?.totalRevenue || 0}</p>
          </div>
          <div className="rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
            <p className="text-xs uppercase tracking-widest text-cream/50">Low Stock</p>
            <p className="mt-2 font-display text-3xl text-saffron">{stats?.lowStockCount || products.filter((p) => p.stock <= 5).length}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            placeholder="Search order or customer"
            className="flex-1 rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
          />
          <select
            value={statusFilter}
            onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}
            className="rounded-xl border border-cream/15 bg-[#0d0806] px-4 py-3 text-sm text-cream"
          >
            <option value="all">All statuses</option>
            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>

        <div className="mt-4 rounded-2xl border border-cream/10 bg-white/[0.02] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream/10 text-xs uppercase tracking-wider text-cream/50">
                <tr>
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream/10 text-cream/80">
                {pagedOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-4 font-medium text-saffron">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-4">
                      <div>{order.customer.name}</div>
                      <div className="text-xs text-cream/50">{order.customer.phone}</div>
                    </td>
                    <td className="py-3 pr-4">₹{order.totalAmount}</td>
                    <td className="py-3 pr-4 text-xs uppercase">
                      {order.paymentMethod === 'razorpay' ? 'UPI' : 'Cash'} ·{' '}
                      {order.paymentStatus}
                    </td>
                    <td className="py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="rounded-lg border border-cream/20 bg-[#0d0806] px-3 py-1 text-xs text-cream"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-cream/60">
            <span>{visibleOrders.length} orders</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-full border border-cream/15 px-3 py-2 disabled:opacity-30">Previous</button>
              <span className="px-2 py-2">{page} / {pageCount}</span>
              <button disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} className="rounded-full border border-cream/15 px-3 py-2 disabled:opacity-30">Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
