
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ArrowRight, Zap, Droplets, Hammer, Paintbrush,
  Sparkles, Wind, Cpu, Wrench, Scissors, Sprout, Car,
  Briefcase, FileText, CreditCard, Clock, Award, MapPin
} from 'lucide-react';

import PublicLayout from '../layouts/PublicLayout';
import WorkerCard from '../components/WorkerCard';
import api from '../services/api';

const ICON_MAP = {
  Zap, Droplets, Hammer, Paintbrush, Sparkles,
  Wind, Cpu, Wrench, Scissors, Sprout, Car, Briefcase
};

const LandingPage = () => {
  const [categories, setCategories] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('sl_home_cats')) || [];
    } catch {
      return [];
    }
  });

  const [featuredWorkers, setFeaturedWorkers] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('sl_home_workers')) || [];
    } catch {
      return [];
    }
  });

  const [categorySearch, setCategorySearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, workerRes] = await Promise.all([
          api.get('/categories'),
          api.get('/workers?limit=6&sort=rating')
        ]);

        const cats = catRes.data.data || [];
        const workers = workerRes.data.data || [];

        setCategories(cats);
        setFeaturedWorkers(workers);

        sessionStorage.setItem('sl_home_cats', JSON.stringify(cats));
        sessionStorage.setItem('sl_home_workers', JSON.stringify(workers));
      } catch (error) {
        console.error('Error loading homepage:', error);
      }
    };

    loadHomeData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    }

    if (locationQuery.trim()) {
      params.set('location', locationQuery.trim());
    }

    navigate(`/workers?${params.toString()}`);
  };

  const filteredCategories = categories.filter((cat) =>
    `${cat.name || ''} ${cat.description || ''}`
      .toLowerCase()
      .includes(categorySearch.toLowerCase())
  );

  return (
    <PublicLayout>
      <main className="bg-[#FFF9F5] dark:bg-[#1E1B18]">

        {/* HERO SECTION */}
        <section className="bg-[#FFF0E5] dark:bg-[#2C211B] overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 py-10 lg:py-12 grid lg:grid-cols-2 gap-8 items-center min-h-[430px]">

            <div className="space-y-5">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#241719] dark:text-white">
                Skill<span className="text-[#B9562D]">Link</span>
              </h1>

              <h2 className="text-3xl sm:text-4xl font-bold text-[#241719] dark:text-white">
                Connect. Hire. Grow.
              </h2>

              <p className="text-lg text-[#493A36] dark:text-[#E8D8CF] max-w-lg leading-relaxed">
                Find skilled workers and trusted services
                near you, anytime, anywhere.
              </p>

              <Link
                to="/services"
                className="inline-flex items-center gap-3 rounded-full bg-[#BD682F] hover:bg-[#A95226] text-white px-7 py-4 font-semibold shadow-md transition"
              >
                Explore Services
                <ArrowRight size={20} />
              </Link>
            </div>

            <div className="flex justify-center items-center">
              <img
                src="/images/skilllink-hero-art.png"
                alt="SkillLink worker and customer illustration"
                className="w-full max-w-[650px] h-auto object-contain"
              />
            </div>

          </div>
        </section>

        {/* SERVICE CATEGORIES */}
        <section className="max-w-7xl mx-auto px-6 py-10">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-[#25191D] dark:text-white">
                Browse Service Categories
              </h2>

              <p className="text-[#6D6467] dark:text-[#C5BAB3] mt-2">
                Explore all verified home and technical service categories on SkillLink.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white dark:bg-[#29231F] border border-[#E9E0DB] dark:border-[#45372F] rounded-full px-5 py-3 w-full md:w-80 shadow-sm">
              <Search size={20} className="text-gray-400" />

              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Filter services..."
                className="w-full bg-transparent outline-none text-sm text-gray-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {filteredCategories.slice(0, 9).map((cat) => {
              const Icon = ICON_MAP[cat.icon] || Wrench;

              return (
                <article
                  key={cat._id}
                  className="bg-white dark:bg-[#29231F] border border-[#EAE3DF] dark:border-[#45372F] rounded-2xl p-6 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-16 h-16 rounded-xl bg-[#FFF0E5] dark:bg-[#493326] text-[#B85C2B] flex items-center justify-center">
                      <Icon size={30} />
                    </div>

                    <span className="bg-[#FFF0E5] dark:bg-[#493326] text-[#A95124] dark:text-[#FFD0AC] rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap">
                      {cat.basePrice != null
                        ? `Starts ₹${cat.basePrice}`
                        : 'View pricing'}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#24191D] dark:text-white">
                    {cat.name}
                  </h3>

                  <p className="text-sm text-[#77717A] dark:text-[#C5BAB3] mt-2 min-h-[48px]">
                    {cat.description || 'Explore trusted professionals for this service.'}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-[#F0EAE6] dark:border-[#45372F]">

                    <Link
                      to={`/workers?category=${cat._id}`}
                      className="text-[#A95124] dark:text-[#F3A36D] font-semibold inline-flex items-center gap-2 hover:underline"
                    >
                      Find Workers
                      <ArrowRight size={17} />
                    </Link>

                    <Link
                      to="/services"
                      className="rounded-full bg-[#BD682F] hover:bg-[#A95226] text-white px-4 py-3 text-sm font-semibold transition"
                    >
                      Request Service
                    </Link>

                  </div>
                </article>
              );
            })}

          </div>

          {filteredCategories.length === 0 && (
            <p className="text-center py-10 text-gray-500">
              No matching service categories found.
            </p>
          )}

          <div className="text-center mt-8">
            <Link
              to="/services"
              className="text-[#A95124] dark:text-[#F3A36D] font-semibold hover:underline"
            >
              View All Services <ArrowRight size={17} className="inline" />
            </Link>
          </div>

        </section>

        {/* FEATURED WORKERS */}
        <section className="bg-white dark:bg-[#24201D] border-y border-[#EAE3DF] dark:border-[#45372F] py-14">
          <div className="max-w-7xl mx-auto px-6">

            <div className="flex justify-between items-center flex-wrap gap-4 mb-8">
              <div>
                <p className="text-sm font-bold text-[#BD682F] uppercase tracking-wider">
                  Top Rated
                </p>

                <h2 className="text-3xl font-extrabold text-[#25191D] dark:text-white mt-1">
                  Featured Verified Workers
                </h2>
              </div>

              <Link
                to="/workers"
                className="text-[#A95124] dark:text-[#F3A36D] font-semibold"
              >
                Explore All Workers <ArrowRight size={17} className="inline" />
              </Link>
            </div>

            {featuredWorkers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredWorkers.map((worker) => (
                  <WorkerCard key={worker._id} worker={worker} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">
                Verified professionals will appear here once approved.
              </p>
            )}

          </div>
        </section>

        {/* HOW SKILLLINK WORKS */}
        <section className="max-w-7xl mx-auto px-6 py-14">

          <div className="text-center mb-10">
            <p className="text-sm font-bold text-[#BD682F] uppercase tracking-wider">
              Simple Process
            </p>

            <h2 className="text-3xl font-extrabold text-[#25191D] dark:text-white mt-2">
              How SkillLink Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

            {[
              {
                icon: FileText,
                title: 'Submit Request',
                desc: 'Describe your service requirement and preferred time.'
              },
              {
                icon: Award,
                title: 'Compare Quotes',
                desc: 'Compare quotations from verified professionals.'
              },
              {
                icon: Clock,
                title: 'Track Progress',
                desc: 'Follow your service progress and communicate with workers.'
              },
              {
                icon: CreditCard,
                title: 'Pay Securely',
                desc: 'Complete payment and access your service invoice.'
              }
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="bg-white dark:bg-[#29231F] border border-[#EAE3DF] dark:border-[#45372F] rounded-2xl p-6"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#BD682F] text-white flex items-center justify-center mb-4">
                    <Icon size={23} />
                  </div>

                  <h3 className="font-bold text-lg text-[#25191D] dark:text-white">
                    {item.title}
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    {item.desc}
                  </p>
                </div>
              );
            })}

          </div>
        </section>

      </main>
    </PublicLayout>
  );
};

export default LandingPage;
