import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  Home,
  Heart,
  Truck,
  PhoneCall,
  ChefHat,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { resolveImageUrl } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { useFavourites } from '../../context/FavouritesContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { Modal } from '../ui/Modal';
import { PincodeChecker } from '../shop/PincodeChecker';

export function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { totalCount, subtotal, hasLiveBird, setIsOpen } = useCart();
  const { favouritesCount } = useFavourites();
  const { user, isAdmin } = useAuth();
  const { savedPincode } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const isShopActive = pathname.startsWith('/shop');
  const isFavActive = pathname.startsWith('/favourites');
  const isTrackActive = pathname.startsWith('/track-order');
  const isBulkActive = pathname.startsWith('/bulk-order');
  const isContactActive = pathname.startsWith('/contact');

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-[#FFF0EA]/98 backdrop-blur-md border-b border-[#f5d8cc]/80 transition-shadow duration-200 ${
          isScrolled
            ? 'shadow-[0_6px_22px_rgba(0,0,0,0.09)]'
            : 'shadow-[0_2px_12px_rgba(0,0,0,0.03)]'
        }`}
      >
        {/* Main Header Row — ABIS Pro Inspired Spacious Layout */}
        <div
          className={`mx-auto flex max-w-[1280px] items-center justify-between gap-2 sm:gap-5 lg:gap-7 px-3 sm:px-6 transition-all duration-200 ${
            isScrolled ? 'h-[62px] sm:h-[72px]' : 'h-[68px] sm:h-[84px]'
          }`}
        >
          {/* Left Group: Iconic Oval Logo + Clean Location Selector */}
          <div className="flex items-center gap-1.5 sm:gap-5 min-w-0 shrink">
            {/* Iconic Vertical Oval Emblem Logo */}
            <Link
              to="/"
              className="flex flex-col items-center shrink-0 group"
              onClick={() => setMobileOpen(false)}
            >
              <div className="relative flex flex-col items-center justify-center rounded-[50%] bg-[#DC0000] px-2.5 sm:px-3.5 py-1.5 border-[2px] border-[#f4c553] shadow-[0_3px_10px_rgba(220,0,0,0.22)] group-hover:scale-[1.03] transition-transform duration-150">
                <span className="rounded-full bg-[#1E8E3E] px-2 py-[1px] text-[7px] font-extrabold uppercase tracking-[0.14em] text-white leading-none">
                  FRESH
                </span>
                <span className="mt-0.5 font-display text-[12px] sm:text-[14px] font-black tracking-tight text-white leading-none">
                  LUCKY
                </span>
                <span className="text-[7px] sm:text-[7.5px] font-bold uppercase tracking-[0.12em] text-[#ffe9b3] leading-none mt-[1px]">
                  CHICKEN
                </span>
              </div>
              <span className="mt-0.5 text-[7px] font-extrabold uppercase tracking-[0.1em] text-[#DC0000] leading-none hidden sm:block">
                FRESHNESS, GUARANTEED
              </span>
            </Link>

            {/* Open Location Trigger (Clean Typography on Peach) */}
            <button
              type="button"
              onClick={() => setLocModalOpen(true)}
              className="flex items-center gap-1 sm:gap-1.5 text-left rounded-[12px] px-1.5 sm:px-2 py-1.5 hover:bg-white/60 transition-colors cursor-pointer min-w-0 max-w-[125px] sm:max-w-[190px]"
            >
              <MapPin className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-[#7c2d12] fill-[#7c2d12]/15 shrink-0" />
              <div className="leading-tight min-w-0">
                <span className="flex items-center gap-0.5 text-[12.5px] sm:text-[14px] font-extrabold text-[#5c2018] truncate">
                  Nagpur
                  <ChevronDown className="h-3.5 w-3.5 text-[#7c2d12] shrink-0" />
                </span>
                <span className="block text-[10px] sm:text-[10.5px] font-medium text-[#8c5a4c] truncate">
                  {savedPincode ? `PIN ${savedPincode}` : 'Nagpur, MH'}
                </span>
              </div>
            </button>
          </div>

          {/* Center: Spacious White Pill Search Bar (Desktop & Tablet) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-[440px] relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-500" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search for the right cut"
              className="w-full rounded-full border border-[#e8d5cc] bg-white pl-11 pr-14 py-2.5 text-[13.5px] text-[#1f2937] placeholder:text-gray-400 shadow-[0_2px_8px_rgba(0,0,0,0.03)] outline-none focus:border-[#EE3E42] focus:shadow-[0_0_0_3px_rgba(238,62,66,0.1)] transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
              <span className="h-5 w-[1px] bg-gray-200 mr-2" aria-hidden="true" />
              <button
                type="submit"
                aria-label="Search products"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-[#FFF0EA] hover:text-[#DC0000] transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Right: Stacked Icon + Label Navigation Items (ABIS Pro Style) */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-5 shrink-0">
            <nav className="hidden lg:flex items-center gap-5">
              {/* Favourites */}
              <NavLink
                to="/favourites"
                className="group flex flex-col items-center gap-1 min-w-[54px] transition-colors"
              >
                <span
                  className={`relative flex h-7 w-7 items-center justify-center rounded-[8px] transition-colors ${
                    isFavActive || favouritesCount > 0
                      ? 'text-[#DC0000]'
                      : 'text-[#4b5563] group-hover:text-[#DC0000]'
                  }`}
                >
                  <Heart className="h-5.5 w-5.5 fill-current" />
                  {favouritesCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC0000] text-white text-[9px] font-extrabold px-1 shadow-xs">
                      {favouritesCount}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[11px] font-bold leading-none ${
                    isFavActive
                      ? 'text-[#DC0000]'
                      : 'text-[#374151] group-hover:text-[#DC0000]'
                  }`}
                >
                  Favourites
                </span>
              </NavLink>

              {/* Category with Hover Mega Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setCatMenuOpen(true)}
                onMouseLeave={() => setCatMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setCatMenuOpen((v) => !v)}
                  className="group flex flex-col items-center gap-1 min-w-[54px] cursor-pointer"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-[8px] transition-colors ${
                      isShopActive || catMenuOpen
                        ? 'bg-[#EE3E42] text-white shadow-xs'
                        : 'bg-[#fde1d6] text-[#DC0000] group-hover:bg-[#EE3E42] group-hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="h-4.5 w-4.5" />
                  </span>
                  <span
                    className={`text-[11px] font-bold leading-none ${
                      isShopActive || catMenuOpen
                        ? 'text-[#DC0000]'
                        : 'text-[#374151] group-hover:text-[#DC0000]'
                    }`}
                  >
                    Category
                  </span>
                </button>

                {catMenuOpen && (
                  <div className="absolute right-0 top-full pt-3 w-72 z-50">
                    <div className="rounded-[18px] bg-white border border-[#f2d0c2] shadow-xl p-2 space-y-1 animate-scale-in">
                      <Link
                        to="/shop"
                        onClick={() => setCatMenuOpen(false)}
                        className="flex items-center justify-between rounded-[12px] px-3 py-2 text-[13px] font-bold text-[#DC0000] hover:bg-[#FFF0EA]"
                      >
                        <span>All Items</span>
                        <span className="text-[11px] font-medium text-gray-500">Full Menu</span>
                      </Link>
                      {categories.map((cat) => (
                        <Link
                          key={cat._id}
                          to={`/shop?category=${cat.slug}`}
                          onClick={() => setCatMenuOpen(false)}
                          className="flex items-center gap-3 rounded-[12px] px-3 py-2 text-[13px] font-semibold text-[#1f2937] hover:bg-[#FFF0EA] hover:text-[#DC0000] transition-colors"
                        >
                          <img
                            src={resolveImageUrl(cat.image)}
                            alt={cat.name}
                            className="h-8 w-8 rounded-full object-cover border border-gray-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="block truncate">{cat.name}</span>
                            <span className="block text-[10px] text-gray-500 truncate">
                              {cat.slug === 'dressed-meat' ? 'Dressed Meat' : 'Live Bird'}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Order Tracker */}
              <NavLink
                to="/track-order"
                className="group flex flex-col items-center gap-1 min-w-[54px] transition-colors"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-[8px] transition-colors ${
                    isTrackActive
                      ? 'text-[#DC0000]'
                      : 'text-[#4b5563] group-hover:text-[#DC0000]'
                  }`}
                >
                  <Truck className="h-5.5 w-5.5" />
                </span>
                <span
                  className={`text-[11px] font-bold leading-none ${
                    isTrackActive
                      ? 'text-[#DC0000]'
                      : 'text-[#374151] group-hover:text-[#DC0000]'
                  }`}
                >
                  Track
                </span>
              </NavLink>

              {/* Bulk / Party & Hotel Orders */}
              <NavLink
                to="/bulk-order"
                className="group flex flex-col items-center gap-1 min-w-[58px] transition-colors"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-[8px] transition-colors ${
                    isBulkActive
                      ? 'text-[#DC0000]'
                      : 'text-[#4b5563] group-hover:text-[#DC0000]'
                  }`}
                >
                  <ChefHat className="h-5.5 w-5.5" />
                </span>
                <span
                  className={`text-[11px] font-bold leading-none whitespace-nowrap ${
                    isBulkActive
                      ? 'text-[#DC0000]'
                      : 'text-[#374151] group-hover:text-[#DC0000]'
                  }`}
                >
                  Bulk Order
                </span>
              </NavLink>

              {/* Help / Contact */}
              <NavLink
                to="/bulk-order"
                onClick={() => setMobileOpen(false)}
                className="py-3 flex items-center gap-2.5 text-sm font-bold text-[#1f2937] hover:text-[#DC0000]"
              >

              </NavLink>
              <NavLink
                to="/contact"
                className="group flex flex-col items-center gap-1 min-w-[46px] transition-colors"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-[8px] transition-colors ${
                    isContactActive
                      ? 'text-[#DC0000]'
                      : 'text-[#4b5563] group-hover:text-[#DC0000]'
                  }`}
                >
                  <PhoneCall className="h-5 w-5" />
                </span>
                <span
                  className={`text-[11px] font-bold leading-none ${
                    isContactActive
                      ? 'text-[#DC0000]'
                      : 'text-[#374151] group-hover:text-[#DC0000]'
                  }`}
                >
                  Help
                </span>
              </NavLink>

              {/* Admin Shortcut (when signed in as admin) */}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className="group flex flex-col items-center gap-1 min-w-[48px] transition-colors"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#DC0000] text-white shadow-xs">
                    <ShieldCheck className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-[11px] font-bold text-[#DC0000] leading-none">
                    Admin
                  </span>
                </NavLink>
              )}
            </nav>

            {/* Cart Icon + Live Badge (Stacked on Desktop, Pill on Small) */}
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open shopping cart"
              className="group relative flex flex-col items-center gap-1 min-w-[48px] cursor-pointer"
            >
              <span
                className={`relative flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-full sm:rounded-[8px] transition-colors ${
                  totalCount > 0
                    ? 'text-[#DC0000]'
                    : 'text-[#4b5563] group-hover:text-[#DC0000]'
                }`}
              >
                <ShoppingCart className="h-5.5 w-5.5" />
                {totalCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#DC0000] text-white text-[9.5px] font-extrabold px-1 shadow-xs">
                    {totalCount}
                  </span>
                )}
              </span>
              <span className="hidden sm:block text-[11px] font-bold text-[#374151] group-hover:text-[#DC0000] leading-none whitespace-nowrap">
                {totalCount > 0 ? (hasLiveBird ? `Cart (${totalCount})` : `₹${Math.round(subtotal)}`) : 'Cart'}
              </span>
            </button>

            {/* Circular Profile / Login Button (Desktop/Tablet; Mobile uses bottom nav Profile) */}
            <Link
              to={user ? '/account' : '/auth'}
              title={user ? `My Account (${user.name})` : 'Login / Register'}
              aria-label={user ? 'My Account' : 'Login'}
              className="hidden sm:flex group flex-col items-center gap-0.5 shrink-0"
            >
              <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white border-[1.5px] border-[#9a4b38] text-[#4b5563] shadow-xs group-hover:border-[#DC0000] group-hover:text-[#DC0000] group-hover:scale-105 transition-all">
                <User className="h-5 w-5 fill-current" />
              </span>
              {user && (
                <span className="hidden xl:block text-[10px] font-bold text-[#5c2018] max-w-[60px] truncate leading-none">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </Link>

            {/* Mobile Hamburger Menu */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#e8c6b8] text-[#1f2937] cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Row 2: Pill Search Bar */}
        <div className="md:hidden px-3 pb-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search for the right cut..."
              className="w-full rounded-full border border-[#e8d5cc] bg-white pl-10 pr-4 py-2 text-[13px] shadow-xs outline-none focus:border-[#EE3E42]"
            />
          </form>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#f5d8cc] bg-white px-4 py-4 space-y-3 shadow-lg animate-fade-in">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setLocModalOpen(true);
              }}
              className="w-full flex items-center gap-2 rounded-full bg-[#FFF0EA] px-4 py-2.5 text-xs font-bold text-[#DC0000]"
            >
              <MapPin className="h-4 w-4" />
              {savedPincode ? `Delivering to PIN ${savedPincode} (Change)` : 'Check Delivery PIN Code'}
            </button>
            <div className="flex flex-col divide-y divide-gray-100">
              <NavLink
                to="/favourites"
                onClick={() => setMobileOpen(false)}
                className="py-3 flex items-center justify-between text-sm font-bold text-[#1f2937] hover:text-[#DC0000]"
              >
                <span className="flex items-center gap-2.5">
                  <Heart className="h-4 w-4 text-[#DC0000] fill-[#DC0000]" />
                  My Favourites
                </span>
                {favouritesCount > 0 && (
                  <span className="rounded-full bg-[#FFF0EA] px-2 py-0.5 text-[11px] font-extrabold text-[#DC0000]">
                    {favouritesCount}
                  </span>
                )}
              </NavLink>
              <NavLink
                to="/shop"
                onClick={() => setMobileOpen(false)}
                className="py-3 flex items-center gap-2.5 text-sm font-bold text-[#1f2937] hover:text-[#DC0000]"
              >
                <LayoutGrid className="h-4 w-4 text-[#DC0000]" />
                All Categories &amp; Cuts
              </NavLink>
              <NavLink
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="py-3 flex items-center gap-2.5 text-sm font-bold text-[#1f2937] hover:text-[#DC0000]"
              >
                <Truck className="h-4 w-4 text-[#DC0000]" />
                Track Order
              </NavLink>
              <NavLink
                to="/bulk-order"
                onClick={() => setMobileOpen(false)}
                className="py-3 flex items-center gap-2.5 text-sm font-bold text-[#1f2937] hover:text-[#DC0000]"
              >

              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="py-3 flex items-center gap-2.5 text-sm font-bold text-[#1f2937] hover:text-[#DC0000]"
              >
                <PhoneCall className="h-4 w-4 text-[#DC0000]" />
                Help &amp; Contact
              </NavLink>
              <NavLink
                to={user ? '/account' : '/auth'}
                onClick={() => setMobileOpen(false)}
                className="py-3 flex items-center gap-2.5 text-sm font-bold text-[#1f2937] hover:text-[#DC0000]"
              >
                <User className="h-4 w-4 text-[#DC0000]" />
                {user ? `My Account (${user.name.split(' ')[0]})` : 'Login / Register'}
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 flex items-center gap-2.5 text-sm font-bold text-[#DC0000]"
                >
                  <ShieldCheck className="h-4 w-4" />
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
          title="What's Fresh in Your Area"
          size="sm"
        >
          <PincodeChecker compact />
        </Modal>
      </header>

      {/* ABIS Pro-Style Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFF0EA]/98 backdrop-blur-md border-t border-[#f5d8cc] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-center text-center">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
                isActive ? 'text-[#DC0000]' : 'text-gray-600'
              }`
            }
          >
            <Home className="h-4.5 w-4.5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/shop"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
                isActive ? 'text-[#DC0000]' : 'text-gray-600'
              }`
            }
          >
            <LayoutGrid className="h-4.5 w-4.5" />
            <span>Category</span>
          </NavLink>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex flex-col items-center -mt-5 cursor-pointer"
          >
            <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#DC0000] text-white shadow-lg border-4 border-[#FFF0EA]">
              <ShoppingCart className="h-5 w-5" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#1f2937] text-white text-[9px] font-extrabold px-1">
                  {totalCount}
                </span>
              )}
            </span>
            <span className="text-[10px] font-extrabold text-[#DC0000] mt-0.5">Cart</span>
          </button>

          <NavLink
            to="/track-order"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
                isActive ? 'text-[#DC0000]' : 'text-gray-600'
              }`
            }
          >
            <Truck className="h-4.5 w-4.5" />
            <span>Track</span>
          </NavLink>

          <NavLink
            to={user ? '/account' : '/auth'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
                isActive ? 'text-[#DC0000]' : 'text-gray-600'
              }`
            }
          >
            <User className="h-4.5 w-4.5" />
            <span>Profile</span>
          </NavLink>
        </div>
      </nav>
    </>
  );
}
