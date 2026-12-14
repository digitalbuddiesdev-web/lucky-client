import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const CITIES = ['Nagpur', 'Pune', 'Mumbai', 'Hyderabad', 'Bengaluru', 'Nashik', 'Indore', 'Raipur'];

export function Footer() {
  const { settings } = useStore();
  const whatsappUrl = `https://wa.me/${String(settings.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Lucky Chicken! I have an enquiry about fresh chicken delivery.'
  )}`;

  return (
    <footer className="mt-auto bg-white border-t border-gray-200">
      {/* Upper Footer */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-center gap-3 pb-8 border-b border-gray-200">
          <div className="flex flex-col leading-none">
            <span className="font-display text-[28px] font-extrabold tracking-tight text-[#D11243]">
              Lucky<span className="text-[#1f2937]">Chicken</span>
            </span>
            <svg viewBox="0 0 110 8" className="w-24 h-2 -mt-0.5 text-[#D11243]" fill="none">
              <path
                d="M4 2 C35 8, 75 8, 106 2"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="hidden sm:inline text-gray-300">|</span>
          <span className="text-xs font-medium text-gray-500">
            Fresh, Antibiotic-Residue-Free Chicken · Delivered in {settings.estimatedDeliveryTime}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 py-10 border-b border-gray-200">
          {/* Categories */}
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#1f2937] mb-4">
              Shop Chicken Cuts
            </h3>
            <ul className="space-y-2 text-[13px] text-gray-600">
              <li>
                <Link to="/shop?category=whole-chicken" className="hover:text-[#D11243]">
                  Whole Chicken
                </Link>
              </li>
              <li>
                <Link to="/shop?category=chicken-curry-cuts" className="hover:text-[#D11243]">
                  Chicken Curry Cuts
                </Link>
              </li>
              <li>
                <Link to="/shop?category=boneless-chicken" className="hover:text-[#D11243]">
                  Boneless Chicken
                </Link>
              </li>
              <li>
                <Link to="/shop?category=special-chicken-cuts" className="hover:text-[#D11243]">
                  Special Chicken Cuts
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#D11243]">
                  Explore All Cuts
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#1f2937] mb-4">
              Useful Links
            </h3>
            <ul className="space-y-2 text-[13px] text-gray-600">
              <li>
                <Link to="/track-order" className="hover:text-[#D11243]">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#D11243]">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#D11243]">
                  Checkout
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D11243]">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#D11243]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Us */}
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#1f2937] mb-4">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-[13px] text-gray-600">
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-[#D11243] shrink-0 mt-0.5" />
                <a href={`tel:${settings.phone}`} className="hover:text-[#D11243]">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-[#D11243] shrink-0 mt-0.5" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#D11243] break-all">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-[#D11243] shrink-0 mt-0.5" />
                <span>{settings.operatingHours}</span>
              </li>
            </ul>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-[8px] border border-[#1d9b5e] px-3.5 py-2 text-[12px] font-semibold text-[#1d9b5e] hover:bg-[#1d9b5e] hover:text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </a>
          </div>

          {/* Registered Address */}
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#1f2937] mb-4">
              Store Address
            </h3>
            <p className="flex items-start gap-2 text-[13px] text-gray-600 leading-relaxed">
              <MapPin className="h-4 w-4 text-[#D11243] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </p>
            <div className="mt-4 rounded-[8px] bg-[#FDF2F4] border border-[#f8dce2] p-3 text-[11px] text-[#1f2937]">
              <strong className="text-[#D11243]">0°–4°C Cold Chain</strong> · Chilled, never frozen,
              cleaned &amp; weighed transparently to order.
            </div>
          </div>
        </div>

        {/* Cities We Serve */}
        <div className="pt-8">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#1f2937] mb-3">
            Cities We Serve &amp; Expanding To
          </h3>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((city) => (
              <span
                key={city}
                className="rounded-full bg-[#f7f7f7] px-3.5 py-1 text-[12px] font-medium text-gray-600"
              >
                {city}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Dark Charcoal Legal Bar */}
      <div className="bg-[#4a4a4a] text-white/85 py-4 px-4 text-center">
        <p className="text-[12px]">
          © {new Date().getFullYear()} {settings.businessName}. All Rights Reserved.
        </p>
        <p className="text-[11px] text-white/65 mt-1">
          Fresh Chicken Retail · Transparent Weight-Based Pricing · Secure Doorstep Delivery
        </p>
      </div>
    </footer>
  );
}
