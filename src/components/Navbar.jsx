import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, ShieldCheck, X } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

export default function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const totalItems = useCartStore((s) => s.getTotalItems());

  useEffect(() => setMenuOpen(false), [pathname]);
  const subtotal = useCartStore((s) => s.getSubtotal());

  const navLinks = [
    { to: '/', label: 'Story' },
    { to: '/menu', label: 'Menu' },
    { to: '/track', label: 'Track Order' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-cream/10 bg-espresso/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-6">
        <Link to="/" className="group flex items-center gap-3 font-display text-xl font-bold tracking-[0.08em] text-cream sm:text-2xl">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-saffron/50 bg-saffron/10 text-saffron transition group-hover:bg-saffron group-hover:text-espresso">च</span>
          <span>ChaiPeCharcha</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`relative text-xs uppercase tracking-widest transition-colors ${
                pathname === link.to
                  ? 'text-saffron after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-full after:bg-saffron'
                  : 'text-cream/70 hover:text-cream'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          <Link
            to="/admin"
            title="Admin Dashboard"
            className="rounded-full border border-cream/15 p-2 text-cream/70 transition hover:border-saffron/60 hover:text-saffron"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>
          <Link
            to="/cart"
            aria-label={`Cart with ${totalItems} items`}
            className="relative flex items-center gap-2 rounded-full border border-saffron/40 bg-saffron/10 px-3 py-2 text-xs font-medium uppercase tracking-wider text-saffron transition hover:bg-saffron hover:text-espresso md:px-4"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="ml-1 rounded-full bg-saffron px-1.5 py-0.5 text-[10px] font-bold text-espresso">
                {totalItems}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-9 w-9 place-items-center rounded-full border border-cream/15 text-cream md:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-cream/10 bg-espresso px-6 py-4 md:hidden" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`block border-b border-cream/[0.06] py-3 text-sm uppercase tracking-widest ${pathname === link.to ? 'text-saffron' : 'text-cream/75'}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}

      {/* Floating mobile cart bar */}
      {totalItems > 0 && pathname !== '/cart' && pathname !== '/checkout' && (
        <Link
          to="/cart"
          className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between rounded-full bg-saffron px-6 py-3 text-xs font-semibold uppercase tracking-widest text-espresso shadow-xl shadow-black/50 md:hidden"
        >
          <span>
            {totalItems} {totalItems === 1 ? 'Item' : 'Items'} · ₹{subtotal}
          </span>
          <span>View Cart →</span>
        </Link>
      )}
    </header>
  );
}
