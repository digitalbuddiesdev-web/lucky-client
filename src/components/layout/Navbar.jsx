import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Menu,
  X,
  User,
  ShieldCheck,
  MapPin,
  Search,
  ChevronDown,
  LayoutGrid,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { resolveImageUrl } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { Modal } from '../ui/Modal';
import { PincodeChecker } from '../shop/PincodeChecker';

export function Navbar() {
  const navigate = useNavigate();
  const { totalCount, subtotal, setIsOpen } = useCart();
  const { user, isAdmin } = useAuth();
  const { settings, savedPincode } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiRequest('/api/categories')
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
      {/* Subtle Top Announcement Strip */}
      <div className="bg-[#FDF2F4] border-b border-[#f8dce2] text-center px-3 py-1.5">
        <p className="text-[11px] sm:text-xs font-medium text-[#D11243] leading-snug">
          {settings.announcementText}
        </p>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 sm:gap-5 px-3 sm:px-6 h-16 sm:h-[72px]">
        {/* Brand Logo (Licious-inspired wordmark with crimson smile curve) */}
        <Link
          to="/"
          className="flex flex-col items-start shrink-0 leading-none group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="font-display text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#D11243]">
            Lucky<span className="text-[#1f2937]">Chicken</span>
          </span>
          <svg
            viewBox="0 0 110 8"
            className="w-20 sm:w-24 h-2 -mt-0.5 text-[#D11243]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 2 C35 8, 75 8, 106 2"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </Link>

        {/* Location Selector Pill */}
        <button
          type="button"
          onClick={() => setLocModalOpen(true)}
          className="hidden sm:flex items-center gap-2 text-left rounded-[8px] px-2.5 py-1.5 hover:bg-gray-50 transition-colors shrink-0 max-w-[180px] cursor-pointer"
        >
          <MapPin className="h-4.5 w-4.5 text-[#D11243] shrink-0" />
          <div className="leading-tight min-w-0">
            <span className="flex items-center gap-1 text-[12px] font-bold text-[#1f2937] truncate">
              Nagpur
              <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
            </span>
            <span className="block text-[10px] text-gray-500 truncate">
              {savedPincode ? `PIN ${savedPincode}` : 'Check delivery PIN'}
            </span>
          </div>
        </button>

        {/* Search Bar (Desktop & Tablet) */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search for any delicious chicken cut"
            className="w-full rounded-[8px] border border-gray-200 bg-[#f7f7f7] pl-4 pr-10 py-2.5 text-[13px] text-[#1f2937] placeholder:text-gray-500 outline-none focus:bg-white focus:border-[#D11243] transition-colors"
          />
          <button
            type="submit"
            aria-label="Search products"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#D11243] cursor-pointer"
          >
            <Search className="h-4.5 w-4.5" />
          </button>
        </form>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 shrink-0">
          {/* Categories Mega Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCatMenuOpen(true)}
            onMouseLeave={() => setCatMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1f2937] hover:text-[#D11243] transition-colors cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4 text-gray-500" />
              Categories
            </button>

            {catMenuOpen && (
              <div className="absolute left-0 top-full pt-3 w-72 z-50">
                <div className="rounded-[12px] bg-white border border-gray-200 shadow-xl p-2 space-y-1">
                  <Link
                    to="/shop"
                    onClick={() => setCatMenuOpen(false)}
                    className="flex items-center justify-between rounded-[8px] px-3 py-2 text-[13px] font-semibold text-[#D11243] hover:bg-[#FDF2F4]"
                  >
                    <span>All Fresh Cuts</span>
                    <span className="text-[11px] font-normal text-gray-500">View all</span>
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/shop?category=${cat.slug}`}
                      onClick={() => setCatMenuOpen(false)}
                      className="flex items-center gap-3 rounded-[8px] px-3 py-2 text-[13px] font-medium text-[#1f2937] hover:bg-[#FDF2F4] hover:text-[#D11243] transition-colors"
                    >
                      <img
                        src={resolveImageUrl(cat.image)}
                        alt={cat.name}
                        className="h-8 w-8 rounded-full object-cover border border-gray-200 shrink-0"
                      />
                      <span className="flex-1 truncate">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/track-order"
            className={({ isActive }) =>
              `text-[13px] font-semibold transition-colors whitespace-nowrap ${
                isActive ? 'text-[#D11243]' : 'text-[#1f2937] hover:text-[#D11243]'
              }`
            }
          >
            Track Order
          </NavLink>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `text-[13px] font-semibold transition-colors whitespace-nowrap ${
                isActive ? 'text-[#D11243]' : 'text-[#1f2937] hover:text-[#D11243]'
              }`
            }
          >
            Contact
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/admin"
              className="inline-flex items-center gap-1 text-[12px] font-bold text-[#D11243] bg-[#FDF2F4] px-2.5 py-1 rounded-[6px] whitespace-nowrap"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Right Actions: Login + Cart + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to={user ? '/account' : '/auth'}
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1f2937] hover:text-[#D11243] transition-colors whitespace-nowrap"
          >
            <User className="h-4.5 w-4.5 text-gray-600" />
            <span className="hidden xl:inline">{user ? user.name.split(' ')[0] : 'Login'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open shopping cart"
            className={`relative inline-flex items-center gap-2 rounded-[8px] px-3 py-2 text-[13px] font-bold transition-colors cursor-pointer ${
              totalCount > 0
                ? 'bg-[#D11243] text-white hover:bg-[#b00f38]'
                : 'bg-gray-100 text-[#1f2937] hover:bg-[#FDF2F4] hover:text-[#D11243]'
            }`}
          >
            <ShoppingCart className="h-4.5 w-4.5 shrink-0" />
            {totalCount > 0 ? (
              <span className="hidden sm:inline text-[12px]">
                {totalCount} · ₹{Math.round(subtotal)}
              </span>
            ) : (
              <span className="hidden sm:inline text-[12px]">Cart</span>
            )}
            {totalCount > 0 && (
              <span className="sm:hidden inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-white text-[#D11243] text-[10px] font-extrabold px-1">
                {totalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[#1f2937] hover:bg-gray-100 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5.5 w-5.5" /> : <Menu className="h-5.5 w-5.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-3 pb-2.5">
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search for chicken curry cut, boneless..."
            className="w-full rounded-[8px] border border-gray-200 bg-[#f7f7f7] pl-3.5 pr-9 py-2 text-[13px] outline-none focus:bg-white focus:border-[#D11243]"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-3 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setLocModalOpen(true);
            }}
            className="w-full flex items-center gap-2 rounded-[8px] bg-[#FDF2F4] px-3 py-2.5 text-xs font-semibold text-[#D11243]"
          >
            <MapPin className="h-4 w-4" />
            {savedPincode ? `Delivering to PIN ${savedPincode} (Change)` : 'Check Delivery PIN Code'}
          </button>
          <div className="flex flex-col divide-y divide-gray-100">
            <NavLink
              to="/shop"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-semibold text-[#1f2937] hover:text-[#D11243]"
            >
              All Categories &amp; Cuts
            </NavLink>
            <NavLink
              to="/track-order"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-semibold text-[#1f2937] hover:text-[#D11243]"
            >
              Track Order
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-semibold text-[#1f2937] hover:text-[#D11243]"
            >
              Contact &amp; Support
            </NavLink>
            <NavLink
              to={user ? '/account' : '/auth'}
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-semibold text-[#1f2937] hover:text-[#D11243]"
            >
              {user ? `My Account (${user.name.split(' ')[0]})` : 'Login / Register'}
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-bold text-[#D11243]"
              >
                Admin Console
              </NavLink>
            )}
          </div>
        </div>
      )}

      {/* Location / PIN Modal */}
      <Modal
        open={locModalOpen}
        onClose={() => setLocModalOpen(false)}
        eyebrow="Doorstep Delivery"
        title="Choose Your Delivery Location"
        size="sm"
      >
        <PincodeChecker compact />
      </Modal>
    </header>
  );
}
