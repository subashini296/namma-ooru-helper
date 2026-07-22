import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ServiceCategory } from '../types';
import {
  Wrench,
  Zap,
  Wind,
  Car,
  Laptop,
  Smartphone,
  Hammer,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const CATEGORY_ICONS: Record<string, any> = {
  Wrench,
  Zap,
  Wind,
  Car,
  Laptop,
  Smartphone,
  Hammer,
  Sparkles,
};

export const CategoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCats();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Local Directory</span>
          <h1 className="text-4xl font-black text-slate-900 mt-1">Service Categories</h1>
          <p className="mt-2 text-sm text-slate-500">
            Browse our full catalog of doorstep services delivered by background-verified specialists.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const IconComponent = CATEGORY_ICONS[cat.iconName] || Wrench;

            return (
              <div
                key={cat.id}
                onClick={() => navigate(`/search?category=${cat.slug}`)}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:border-teal-500 hover:-translate-y-1 transition-all cursor-pointer"
              >
                <div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors shadow-inner mb-4">
                    <IconComponent className="h-7 w-7" />
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-lg group-hover:text-teal-700">{cat.name}</h3>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">{cat.description}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-teal-700">
                  <span>Browse Specialists</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
