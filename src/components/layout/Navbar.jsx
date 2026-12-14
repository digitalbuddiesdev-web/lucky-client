import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Menu, X, User, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { RoosterCrestEmblem } from '../brand/BotanicalLineArt';
import { Button } from '../ui/Button';

export function Navbar() {
  const { totalCount, setIsOpen } = useCart();
  const { user, isAdmin } = useAuth();
  const { settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/shop', label: 'Our Cuts' },
    { to: '/track-order', label: 'Track Order' },
    { to: '/contact', label: 'Contact' },
  ];

  const linkClass = ({ isActive }) =>
    `font-nav text-[12px] tracking-[0.18em] transition-colors whitespace-nowrap ${
      isActive ? 'text-[#234386] font-semibold' : 'text-[#234386]/80 hover:text-[#234386]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fbf9f6]/95 backdrop-blur-sm border-b border-black/10">
      {/* Subtle announcement strip */}
      <div className="bg-[#234386] text-white text-center px-4 py-1.5">
        <p className="font-nav text-[10px] sm:text-[11px] tracking-[0.16em] text-white/95 truncate">
          {settings.announcementText}
        </p>
      </div>

      <div className="mx-auto flex max-w-[1240px] items-center justify-between px-4 sm:px-6 lg:px-8 h-20">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0 group"
          onClick={() => setMobileOpen(false)}
        >
          <RoosterCrestEmblem
            color="#234386"
            className="h-10 w-10 transition-transform duration-300 group-hover:rotate-6"
          />
          <div className="leading-none">
            <span className="block font-display text-[28px] tracking-[0.06em] text-[#234386]">
              Lucky Chicken
            </span>
            <span className="block font-script text-[14px] text-[#ed7328] -mt-0.5">
              fresh to your doorstep
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-10">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className="inline-flex items-center gap-1.5 font-nav text-[12px] tracking-[0.18em] text-[#ed7328] font-medium hover:text-[#234386] transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to={user ? '/account' : '/auth'}
            className="hidden sm:inline-flex items-center gap-2 font-nav text-[11px] tracking-[0.15em] text-[#234386] hover:text-[#ed7328] transition-colors"
          >
            <User className="h-4 w-4" strokeWidth={1.7} />
            <span className="hidden xl:inline">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open shopping cart"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#234386]/25 bg-white text-[#234386] hover:border-[#234386] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#234386] px-1 text-[10px] font-semibold text-white">
                {totalCount}
              </span>
            )}
          </button>

          <Button to="/shop" size="sm" className="hidden md:inline-flex">
            Order Now
          </Button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-full text-[#234386] cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-black/10 bg-[#fbf9f6] px-6 py-6 space-y-4">
          <div className="flex flex-col gap-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="font-nav text-[13px] tracking-[0.18em] text-[#234386]"
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to={user ? '/account' : '/auth'}
              onClick={() => setMobileOpen(false)}
              className="font-nav text-[13px] tracking-[0.18em] text-[#234386]"
            >
              {user ? `Account (${user.name.split(' ')[0]})` : 'Sign In / Register'}
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="font-nav text-[13px] tracking-[0.18em] text-[#ed7328] font-medium"
              >
                Admin Dashboard
              </NavLink>
            )}
          </div>
          <div className="pt-2">
            <Button
              to="/shop"
              className="w-full"
              size="sm"
              onClick={() => setMobileOpen(false)}
            >
              Shop Fresh Chicken
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
