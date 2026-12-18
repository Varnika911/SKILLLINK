import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  MapPin,
  Briefcase,
  Clock,
  IndianRupee,
  CheckCircle2,
  ArrowLeft,
  CalendarPlus
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import RatingStars from '../components/RatingStars';
import Loader from '../components/Loader';
import api, { resolveFileUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

const WorkerProfileDetails = () => {
  const { id } = useParams();
  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/workers/${id}`)
      .then((res) => {
        setWorker(res.data.data.worker);
        setReviews(res.data.data.reviews || []);
      })
      .catch(() => setWorker(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <PublicLayout>
        <Loader text="Loading worker profile..." />
      </PublicLayout>
    );
  }

  if (!worker) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Worker profile not found</h2>
          <Link to="/workers" className="text-indigo-700 font-semibold mt-4 inline-block">
            ← Back to Search Workers
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const u = worker.user || {};
  const handleBookNow = () => {
    const firstCat = worker.categories?.[0]?._id || '';
    if (user?.role === 'customer') {
      navigate(`/customer/request?worker=${worker._id}&category=${firstCat}`);
    } else {
      navigate('/customer/login');
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <Link to="/workers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline">
          <ArrowLeft size={16} /> Back to Workers
        </Link>

        <Card>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-5">
              {u.avatar ? (
                <img
                  src={resolveFileUrl(u.avatar)}
                  alt={u.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl gradient-brand text-white text-2xl font-extrabold flex items-center justify-center shrink-0">
                  {(u.name || 'W')[0].toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900">{u.name}</h1>
                  {worker.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                      <BadgeCheck size={14} /> Verified Provider
                    </span>
                  )}
                  <StatusBadge status={worker.availability} />
                </div>
                <p className="text-indigo-700 font-semibold mt-1">{worker.headline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <RatingStars rating={worker.averageRating} totalReviews={worker.totalReviews} />
                  <span className="flex items-center gap-1">
                    <CheckCircle2 size={15} className="text-emerald-600" /> {worker.completedJobsCount} jobs completed
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2">
              <div className="text-right">
                <p className="text-xs text-slate-500 uppercase font-semibold">Starting Rate</p>
                <p className="text-2xl font-extrabold text-slate-900 flex items-center">
                  <IndianRupee size={20} />
                  {worker.hourlyRate}/hr
                </p>
              </div>
              <Button onClick={handleBookNow} size="md">
                <CalendarPlus size={16} /> Request Service
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card title="About & Experience">
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {worker.bio || 'Experienced service professional dedicated to punctual, high-quality workmanship.'}
              </p>
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Skills & Specializations</h4>
                <div className="flex flex-wrap gap-2">
                  {(worker.skills || []).map((skill, idx) => (
                    <span key={idx} className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            <Card title={`Customer Reviews (${reviews.length})`}>
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No customer reviews yet.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-sm text-slate-900">{rev.customer?.name || 'Customer'}</p>
                        <RatingStars rating={rev.rating} size={13} />
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {rev.booking?.title} • {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-slate-700 mt-2">{rev.comment}</p>
                      {rev.workerReply && (
                        <div className="mt-2 ml-4 p-3 rounded-xl bg-indigo-50/70 text-xs text-slate-700">
                          <span className="font-bold text-indigo-800">Worker Reply:</span> {rev.workerReply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <Card title="Service Details">
              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <Briefcase size={16} className="text-indigo-600" />
                  <span>{worker.experienceYears} years experience</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin size={16} className="text-purple-600" />
                  <span>
                    {worker.primaryCity || 'Local'} (Radius: {worker.serviceRadiusKm} km)
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock size={16} className="text-blue-600" />
                  <span>
                    {worker.workingHours?.startTime || '09:00'} – {worker.workingHours?.endTime || '19:00'}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Categories</p>
                <div className="flex flex-wrap gap-1.5">
                  {(worker.categories || []).map((c) => (
                    <span key={c._id} className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 text-xs font-semibold">
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>

              {worker.serviceLocations?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Service Areas</p>
                  <p className="text-xs text-slate-600">{worker.serviceLocations.join(', ')}</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default WorkerProfileDetails;