import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-cream/10 bg-[#0d0806] py-12 text-cream/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
        <div>
          <p className="font-display text-2xl font-bold tracking-[0.14em] text-saffron">ChaiPeCharcha</p>
          <p className="mt-1 text-xs">Freshly brewed tapri chai · Open Daily 7 AM – 11 PM</p>
        </div>
        <div className="flex gap-6 text-xs uppercase tracking-widest">
          <Link to="/menu" className="hover:text-saffron">Menu</Link>
          <Link to="/track" className="hover:text-saffron">Track Order</Link>
          <Link to="/admin" className="hover:text-saffron">Admin</Link>
        </div>
        <p className="text-xs">© {new Date().getFullYear()} ChaiPeCharcha. All rights reserved.</p>
      </div>
    </footer>
  );
}
