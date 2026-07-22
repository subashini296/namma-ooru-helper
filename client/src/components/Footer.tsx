import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Phone, Mail, MapPin, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-bold shadow-lg">
                <Wrench className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-xl text-white">Namma Ooru Helper</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Your trusted hyperlocal platform connecting Tamil Nadu homes and businesses with verified electricians, plumbers, mechanics, AC technicians, and repair experts.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/search" className="hover:text-teal-400 transition-colors">Find Local Services</Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-teal-400 transition-colors">Service Categories</Link>
              </li>
              <li>
                <Link to="/register?role=PROVIDER" className="hover:text-teal-400 transition-colors">Become a Service Provider</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-400 transition-colors">About Us</Link>
              </li>
            </ul>
          </div>

          {/* Popular Categories */}
          <div>
            <h4 className="font-semibold text-white mb-4">Popular Services</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Plumbing & Tap Repair</li>
              <li>Electrical & Short Circuit Fix</li>
              <li>Split AC Wet Cleaning & Gas Refill</li>
              <li>Doorstep Bike & Car Service</li>
              <li>Laptop Motherboard & SSD Upgrade</li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="font-semibold text-white mb-4">Contact Support</h4>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-teal-400" />
                <span>Anna Salai, T. Nagar, Chennai, Tamil Nadu</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-teal-400" />
                <span>+91 1800 425 0000 (Toll Free)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-teal-400" />
                <span>support@nammaooru.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Namma Ooru Helper Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> for Tamil Nadu local communities
          </p>
        </div>
      </div>
    </footer>
  );
};
