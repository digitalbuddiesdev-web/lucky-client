import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { RoosterCrestEmblem } from '../brand/BotanicalLineArt';
import { WaveDivider } from '../brand/WaveDivider';

export function Footer() {
  const { settings } = useStore();
  const whatsappUrl = `https://wa.me/${String(settings.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Lucky Chicken! I have an enquiry about fresh chicken delivery.'
  )}`;

  return (
    <footer className="relative mt-auto">
      <WaveDivider fill="#234386" variant={2} />
      <div className="bg-[#234386] text-white pt-10 pb-12">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-white/15">
            {/* Brand */}
            <div className="lg:col-span-1 space-y-4">
              <div className="flex items-center gap-3">
                <RoosterCrestEmblem color="#ffffff" className="h-11 w-11" />
                <div>
                  <div className="font-display text-[32px] leading-none tracking-[0.06em]">
                    Lucky Chicken
                  </div>
                  <div className="font-script text-[18px] text-[#ffc400]">
                    Fresh Chicken, Delivered!
                  </div>
                </div>
              </div>
              <p className="text-sm text-white/75 leading-relaxed">
                Lucky Chicken makes buying fresh chicken easier and more convenient. Choose your
                cuts, pick your exact weight, and get doorstep delivery in{' '}
                {settings.estimatedDeliveryTime}.
              </p>
            </div>

            {/* Categories */}
            <div>
              <h3 className="eyebrow-label text-[#ffc400] mb-5">Chicken Cuts</h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link to="/shop?category=whole-chicken" className="hover:text-white transition-colors">
                    Whole Chicken
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=chicken-curry-cuts" className="hover:text-white transition-colors">
                    Chicken Curry Cuts
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=boneless-chicken" className="hover:text-white transition-colors">
                    Boneless Chicken
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=special-chicken-cuts" className="hover:text-white transition-colors">
                    Special Chicken Cuts
                  </Link>
                </li>
                <li>
                  <Link to="/shop" className="hover:text-white transition-colors">
                    Explore All Products
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="eyebrow-label text-[#ffc400] mb-5">Quick Links</h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link to="/track-order" className="hover:text-white transition-colors">
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link to="/account" className="hover:text-white transition-colors">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link to="/checkout" className="hover:text-white transition-colors">
                    Checkout
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact & Support
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    Admin Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Info (editable from Admin) */}
            <div>
              <h3 className="eyebrow-label text-[#ffc400] mb-5">Reach Us</h3>
              <ul className="space-y-3 text-sm text-white/80">
                <li className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 mt-0.5 text-[#ffc400] shrink-0" />
                  <a href={`tel:${settings.phone}`} className="hover:text-white">
                    {settings.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 mt-0.5 text-[#ffc400] shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white break-all">
                    {settings.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 mt-0.5 text-[#ffc400] shrink-0" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 mt-0.5 text-[#ffc400] shrink-0" />
                  <span>{settings.operatingHours}</span>
                </li>
              </ul>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-[32px] border border-[#ffc400]/70 px-4 py-2 font-nav text-[11px] tracking-[0.14em] text-[#ffc400] hover:bg-[#ffc400] hover:text-[#234386] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
            <p className="font-nav tracking-[0.14em] uppercase">
              Fresh Cuts · Transparent Weight Pricing · Doorstep Delivery
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
