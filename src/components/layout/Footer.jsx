import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const CITIES = ['Nagpur', 'Raipur', 'Bhilai', 'Durg', 'Pune', 'Mumbai', 'Nashik', 'Indore'];

export function Footer() {
  const { settings } = useStore();
  const whatsappUrl = `https://wa.me/${String(settings.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Lucky Chicken! I have an enquiry about fresh chicken delivery.'
  )}`;

  return (
    <footer className="mt-auto bg-[#FFF0EA] border-t border-[#f5d8cc] pb-24 md:pb-0">
      {/* Upper Footer */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-center gap-3 pb-8 border-b border-[#f0cfc2]">
          <div className="rounded-full bg-[#DC0000] px-4 py-1.5 text-center">
            <span className="block font-display text-[18px] font-extrabold tracking-tight text-white leading-none">
              Lucky Chicken
            </span>
            <span className="block text-[7px] font-bold uppercase tracking-[0.16em] text-[#FFF0EA]/90 mt-0.5 leading-none">
              FRESHNESS GUARANTEED
            </span>
          </div>
          <span className="hidden sm:inline text-[#e2bdb0]">|</span>
          <span className="text-xs font-semibold text-gray-700">
            Fresh Live Bird &amp; Dressed Meat · Prepared Your Way: Chamdi nikal ke · Bhuna Hua Chicken
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 py-10 border-b border-[#f0cfc2]">
          {/* Categories */}
          <div>
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#1f2937] mb-4">
              Categories
            </h3>
            <ul className="space-y-2 text-[13px] font-medium text-gray-700">
              <li>
                <Link to="/shop?category=cockerel" className="hover:text-[#DC0000]">
                  Cockerel (Live Bird)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=hyderabadi" className="hover:text-[#DC0000]">
                  Hyderabadi (Live Bird)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=layer" className="hover:text-[#DC0000]">
                  Layer (Live Bird)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=broiler" className="hover:text-[#DC0000]">
                  Broiler (Live Bird)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=parent" className="hover:text-[#DC0000]">
                  Parent (Live Bird)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=dressed-meat" className="hover:text-[#DC0000]">
                  Dressed Meat (Boneless, Leg, Wings, Lollipop)
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#1f2937] mb-4">
              Useful Links
            </h3>
            <ul className="space-y-2 text-[13px] font-medium text-gray-700">
              <li>
                <Link to="/shop" className="hover:text-[#DC0000]">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/bulk-order" className="hover:text-[#DC0000]">
                  Bulk Order (Party &amp; Hotel)
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#DC0000]">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#DC0000]">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#DC0000]">
                  Help &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/corner/login" className="hover:text-[#DC0000]">
                  Chicken Corner Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#DC0000]">
                  Super Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Us */}
          <div>
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#1f2937] mb-4">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-[13px] text-gray-700">
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-[#DC0000] shrink-0 mt-0.5" />
                <a href={`tel:${settings.phone}`} className="hover:text-[#DC0000]">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-[#DC0000] shrink-0 mt-0.5" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#DC0000] break-all">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-[#DC0000] shrink-0 mt-0.5" />
                <span>{settings.operatingHours}</span>
              </li>
            </ul>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white border border-[#1E8E3E] px-4 py-2 text-[12px] font-bold text-[#1E8E3E] hover:bg-[#1E8E3E] hover:text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </a>
          </div>

          {/* Registered Address */}
          <div>
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#1f2937] mb-4">
              Store Address
            </h3>
            <p className="flex items-start gap-2 text-[13px] text-gray-700 leading-relaxed">
              <MapPin className="h-4 w-4 text-[#DC0000] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </p>
            <div className="mt-4 rounded-[14px] bg-white border border-[#f2d0c2] p-3 text-[11px] text-[#1f2937]">
              <strong className="text-[#DC0000]">100% Fresh Cut</strong> · Cut fresh on order,
              hygienically cleaned, weighed transparently.
            </div>
          </div>
        </div>

        {/* Cities We Serve */}
        <div className="pt-8">
          <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#1f2937] mb-3">
            Serving Areas
          </h3>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((city) => (
              <span
                key={city}
                className="rounded-full bg-white border border-[#f2d0c2] px-3.5 py-1 text-[12px] font-semibold text-gray-700"
              >
                {city}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#1f2937] text-white/85 py-4 px-4 text-center">
        <p className="text-[12px]">
          © {new Date().getFullYear()} {settings.businessName}. All Rights Reserved.
        </p>
        <p className="text-[11px] text-white/60 mt-1">
          Fresh Live Bird &amp; Dressed Chicken · Transparent Per-KG Pricing · Doorstep Delivery
        </p>
      </div>
    </footer>
  );
}
