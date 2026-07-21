import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  CreditCard,
} from 'lucide-react';
import VisitorCounter from './VisitorCounter';

const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-white/70 bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_0.9fr_0.9fr]">
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/logo.png"
                alt="OheBRO"
                className="h-12 w-12 rounded-2xl object-cover shadow-lg"
              />
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-white/45">
                  Premium shopping
                </p>
                <h2 className="text-2xl font-black tracking-tight">OheBRO</h2>
              </div>
            </Link>

            <p className="max-w-xl text-sm leading-7 text-white/65">
              A modern storefront built for fast discovery, smooth checkout, and a more elevated shopping experience.
            </p>

            <div className="rounded-[28px] border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-[10px] font-black uppercase tracking-[0.35em] text-white/40">
                Newsletter
              </p>
              <div className="mt-3 flex flex-col gap-2 rounded-[24px] border border-white/10 bg-white/5 p-1.5 sm:flex-row sm:items-center sm:rounded-full">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="h-11 min-w-0 flex-1 rounded-full bg-transparent px-4 text-sm text-white placeholder:text-white/30 focus:outline-none"
                />
                <button
                  type="button"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-emerald-500 px-4 text-sm font-semibold text-white transition-all hover:bg-emerald-400"
                >
                  Subscribe
                  <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.32em] text-white/40">Quick links</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <Link className="transition-colors hover:text-white" to="/shop">
                  Shop all products
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" to="/categories">
                  Categories
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" to="/cart">
                  Cart
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" to="/checkout">
                  Checkout
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" to="/admin/login">
                  Admin portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.32em] text-white/40">Categories</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link className="hover:text-white" to="/shop?category=Retro">Retro</Link></li>
              <li><Link className="hover:text-white" to="/shop?category=Imported%20Retro">Imported Retro</Link></li>
              <li><Link className="hover:text-white" to="/shop?category=BD%20Premium">BD Premium</Link></li>
              <li><Link className="hover:text-white" to="/shop?category=Imported%20Fan">Imported Fan</Link></li>
              <li><Link className="hover:text-white" to="/shop?category=FAN%20Edition">FAN Edition</Link></li>
              <li><Link className="hover:text-white" to="/shop?featured=true">Featured drops</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.32em] text-white/40">Contact</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-emerald-400" />
                musfiqurrahmantushar11@gmail.com
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-emerald-400" />
                01950242384
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-emerald-400" />
                Sector 4, Azompur, Uttara, Dhaka-1230
              </li>
            </ul>

            <div className="flex items-center gap-3">
              <a
                href="#"
                aria-label="Facebook"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-all hover:bg-white hover:text-slate-950"
              >
                <Facebook className="h-4.5 w-4.5" />
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-all hover:bg-white hover:text-slate-950"
              >
                <Instagram className="h-4.5 w-4.5" />
              </a>
              <a
                href="https://wa.me/8801706003435"
                aria-label="WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-all hover:bg-white hover:text-slate-950"
              >
                <MessageCircle className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-4 border-t border-white/10 pt-6 md:grid-cols-[auto_1fr_auto] md:items-center">
          <VisitorCounter />
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-white/40">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">Visa</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">Mastercard</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">bKash</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">Nagad</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">SSLCommerz</span>
          </div>
          <div className="text-center text-xs text-white/40 md:text-right">
            © {new Date().getFullYear()} OheBRO. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
