import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, Droplets, Hammer, Paintbrush, Sparkles, Wind, Cpu, Wrench, Scissors, Sprout, Car, Briefcase, ArrowRight, Home, ChevronRight
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import SearchBar from '../components/SearchBar';
import Loader from '../components/Loader';
import Button from '../components/Button';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ICON_MAP = { Zap, Droplets, Hammer, Paintbrush, Sparkles, Wind, Cpu, Wrench, Scissors, Sprout, Car, Briefcase };

const BrowseServices = () => {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PublicLayout>
      <div className="bg-white dark:bg-[#1E1B18] border-b border-[#EAE6E1] dark:border-[#2F2A25]">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center gap-2 text-xs text-[#737373] dark:text-[#A39B91]">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-[#A66A46] transition-colors">
            <Home size={13} /> Home
          </Link>
          <ChevronRight size={13} />
          <span className="font-semibold text-[#A66A46]">All Services</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-[#1A1A1A] dark:text-[#F5F2EE]">Browse Service Categories</h1>
            <p className="text-sm text-[#737373] dark:text-[#A39B91] mt-1">
              Explore all verified home and technical service categories on SkillLink.
            </p>
          </div>
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter services..."
            className="w-full md:w-72"
          />
        </div>

        {loading ? (
          <Loader text="Loading services..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || Wrench;
              return (
                <div
                  key={cat._id}
                  className="bg-white dark:bg-[#1E1B18] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-[#A66A46] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-lg bg-[#FBF5F1] dark:bg-[#2C211B] text-[#A66A46] flex items-center justify-center">
                        <Icon size={24} />
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#F4F3F1] dark:bg-[#26221E] text-[#A66A46] text-xs font-bold">
                        Starts ₹{cat.basePrice}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#F5F2EE]">{cat.name}</h2>
                    <p className="text-sm text-[#737373] dark:text-[#A39B91] mt-2 leading-relaxed">{cat.description}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EFECE7] dark:border-[#2F2A25] flex items-center justify-between gap-3">
                    <Link
                      to={`/workers?category=${cat._id}`}
                      className="text-sm font-semibold text-[#A66A46] hover:underline inline-flex items-center gap-1"
                    >
                      Find Workers <ArrowRight size={14} />
                    </Link>
                    <Link to={user?.role === 'customer' ? `/customer/request?category=${cat._id}` : '/customer/login'}>
                      <Button size="sm" variant="primary">
                        Request Service
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default BrowseServices;
