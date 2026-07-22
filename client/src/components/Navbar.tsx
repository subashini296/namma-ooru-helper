import React, { useState } from 'react';
import { Link, useNavigate, useLocation as useRouterLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocation, PRESET_LOCATIONS } from '../context/LocationContext';
import {
  MapPin,
  Search,
  User as UserIcon,
  LogOut,
  Calendar,
  Heart,
  ShieldAlert,
  Menu,
  X,
  Compass,
  Wrench,
  ChevronDown,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { locationName, setLocation, requestCurrentLocation, isLocating } = useLocation();
  const navigate = useNavigate();
  const routerLocation = useRouterLocation();

  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'PROVIDER') return '/provider-dashboard';
    return '/customer-dashboard';
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-extrabold text-lg text-slate-900 tracking-tight">Namma Ooru</span>
              <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 uppercase">Helper</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium -mt-1 hidden sm:block">Trusted Local Experts Near You</p>
          </div>
        </Link>

        {/* Location Selector */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setIsLocationOpen(!isLocationOpen)}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-colors"
          >
            <MapPin className="h-4 w-4 text-teal-600" />
            <span className="max-w-[140px] truncate">{locationName}</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {isLocationOpen && (
            <div className="absolute left-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl ring-1 ring-black/5 z-50">
              <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Select Neighborhood
              </div>
              <button
                onClick={() => {
                  requestCurrentLocation();
                  setIsLocationOpen(false);
                }}
                disabled={isLocating}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50 transition-colors"
              >
                <Compass className={`h-4 w-4 text-teal-600 ${isLocating ? 'animate-spin' : ''}`} />
                {isLocating ? 'Detecting Location...' : 'Use Current Live Location'}
              </button>
              <div className="my-1 border-t border-slate-100" />
              {PRESET_LOCATIONS.map((loc) => (
                <button
                  key={loc.name}
                  onClick={() => {
                    setLocation(loc.name, loc.lat, loc.lng);
                    setIsLocationOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    locationName === loc.name ? 'bg-slate-100 text-teal-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{loc.name}</span>
                  {locationName === loc.name && <div className="h-2 w-2 rounded-full bg-teal-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link
            to="/"
            className={`hover:text-teal-600 transition-colors ${
              routerLocation.pathname === '/' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Home
          </Link>
          <Link
            to="/search"
            className={`hover:text-teal-600 transition-colors ${
              routerLocation.pathname === '/search' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Services
          </Link>
          <Link
            to="/categories"
            className={`hover:text-teal-600 transition-colors ${
              routerLocation.pathname === '/categories' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Categories
          </Link>
          <Link
            to="/about"
            className={`hover:text-teal-600 transition-colors ${
              routerLocation.pathname === '/about' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            About Us
          </Link>
        </nav>

        {/* Action Buttons & User Menu */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/search')}
            className="flex items-center gap-1.5 rounded-full p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors md:hidden"
            title="Search Services"
          >
            <Search className="h-5 w-5" />
          </button>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-3 hover:shadow-sm transition-all"
              >
                <img
                  src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.name}`}
                  alt={user.name}
                  className="h-8 w-8 rounded-full bg-teal-50 object-cover ring-2 ring-teal-500/20"
                />
                <span className="hidden sm:inline-block text-sm font-medium text-slate-800 max-w-[100px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                  {user.role}
                </span>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl ring-1 ring-black/5 z-50">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      to={getDashboardPath()}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <UserIcon className="h-4 w-4 text-slate-500" />
                      Dashboard
                    </Link>

                    {user.role === 'CUSTOMER' && (
                      <>
                        <Link
                          to="/my-bookings"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Calendar className="h-4 w-4 text-slate-500" />
                          My Bookings
                        </Link>
                        <Link
                          to="/favorites"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Heart className="h-4 w-4 text-slate-500" />
                          Favorites
                        </Link>
                      </>
                    )}

                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <ShieldAlert className="h-4 w-4 text-rose-500" />
                        Admin Control Panel
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setIsUserMenuOpen(false);
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4 text-rose-500" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-gradient-to-r from-teal-600 to-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-teal-500/20 hover:from-teal-700 hover:to-emerald-700 transition-all"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex items-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 pt-2 pb-6 lg:hidden space-y-3">
          <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-slate-100"
            >
              Home
            </Link>
            <Link
              to="/search"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-slate-100"
            >
              Search Services
            </Link>
            <Link
              to="/categories"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-slate-100"
            >
              Service Categories
            </Link>
            <Link
              to="/about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-slate-100"
            >
              About Namma Ooru Helper
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
