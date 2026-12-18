import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, IndianRupee, ShieldAlert, Navigation } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import SearchBar from '../../components/SearchBar';
import Select from '../../components/Select';
import Input from '../../components/Input';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';

const AvailableJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [verificationMeta, setVerificationMeta] = useState({ isVerified: true, verificationStatus: 'Approved' });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [maxDistanceKm, setMaxDistanceKm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || []));
  }, []);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (city) params.set('city', city);
      if (maxDistanceKm) params.set('maxDistanceKm', maxDistanceKm);
      const res = await api.get(`/workers/me/jobs?${params.toString()}`);
      setJobs(res.data.data || []);
      if (res.data.meta) {
        setVerificationMeta(res.data.meta);
      }
    } finally {
      setLoading(false);
    }
  }, [search, category, city, maxDistanceKm]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  return (
    <DashboardLayout title="Available Jobs" subtitle="Browse open customer service requests and submit quotations">
      {!verificationMeta.isVerified && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-amber-600 shrink-0" size={22} />
            <div>
              <p className="text-sm font-bold text-amber-900">
                Verification Required to Bid ({verificationMeta.verificationStatus})
              </p>
              <p className="text-xs text-amber-700">
                You can preview open requests, but administrator verification approval is required before submitting quotations.
              </p>
            </div>
          </div>
          <Link to="/worker/documents">
            <Button size="sm" variant="primary">
              Upload Verification Docs
            </Button>
          </Link>
        </div>
      )}
      <div className="bg-white dark:bg-[#1E1B18] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search job title or description..." />
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="All Categories"
          options={categories.map((c) => ({ value: c._id, label: c.name }))}
        />
        <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Filter by city (e.g. Mumbai)" />
        <Select
          value={maxDistanceKm}
          onChange={(e) => setMaxDistanceKm(e.target.value)}
          placeholder="Any GPS Distance"
          options={[
            { value: '10', label: 'Within 10 km' },
            { value: '25', label: 'Within 25 km' },
            { value: '50', label: 'Within 50 km' }
          ]}
        />
      </div>

      {loading ? (
        <Loader text="Loading available jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState title="No open jobs found" description="Try clearing your filters to view all open requests." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <Card key={job._id}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-indigo-700">{job.bookingNumber}</span>
                <StatusBadge status={job.status} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
              <p className="text-xs font-semibold text-purple-700 mt-0.5">{job.category?.name}</p>
              <p className="text-sm text-slate-600 mt-2 line-clamp-2">{job.description}</p>

              <div className="grid grid-cols-2 gap-2 text-xs text-[#5C5750] dark:text-[#C5BEB5] bg-[#F9F8F6] dark:bg-[#181512] border border-[#EFECE7] dark:border-[#2F2A25] rounded-lg p-3 my-4">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#A66A46]" /> {job.serviceLocation?.city}
                  {job.distanceKm !== null && job.distanceKm !== undefined && (
                    <span className="ml-1 text-[#A66A46] font-bold">({job.distanceKm} km)</span>
                  )}
                </span>
                <span className="flex items-center gap-1.5">
                  <IndianRupee size={14} className="text-emerald-600" /> Budget: ₹{job.budget}
                </span>
                <span className="flex items-center gap-1.5 col-span-2">
                  <Calendar size={14} className="text-[#F47C20]" /> {new Date(job.preferredDate).toLocaleDateString()} at {job.preferredTime}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <Link to={`/worker/jobs/${job._id}`}>
                  <Button size="sm" variant="outline">
                    Job Details
                  </Button>
                </Link>
                {job.myQuotation ? (
                  <Link to="/worker/quotations">
                    <Button size="sm" variant="secondary">
                      Quoted ₹{job.myQuotation.totalAmount} ({job.myQuotation.status})
                    </Button>
                  </Link>
                ) : verificationMeta.isVerified ? (
                  <Link to={`/worker/jobs/${job._id}/quote`}>
                    <Button size="sm">Submit Quotation</Button>
                  </Link>
                ) : (
                  <Link to="/worker/documents">
                    <Button size="sm" variant="outline">
                      Verify to Quote
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default AvailableJobs;
