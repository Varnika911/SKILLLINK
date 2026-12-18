import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  Briefcase,
  Wallet,
  Star,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';

const WorkerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/workers/me/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Worker Dashboard">
        <Loader text="Loading worker dashboard..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const worker = data?.worker || {};

  return (
    <DashboardLayout
      title="Worker Dashboard"
      subtitle="Track quotations, active customer bookings, earnings, and new job opportunities"
      action={
        <Link to="/worker/jobs">
          <Button>Browse Available Jobs</Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {!worker.isVerified && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-amber-600 shrink-0" size={22} />
              <div>
                <p className="text-sm font-bold text-amber-900">
                  Verification Status: {worker.verificationStatus}
                </p>
                <p className="text-xs text-amber-700">
                  Upload your Government ID and trade certificates so customers see your Verified badge in search.
                </p>
              </div>
            </div>
            <Link to="/worker/documents">
              <Button size="sm" variant="primary">
                Upload Documents
              </Button>
            </Link>
          </div>
        )}

        {worker.isVerified && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center gap-2.5 text-emerald-800 text-sm font-semibold">
            <ShieldCheck size={18} className="text-emerald-600" />
            Verified SkillLink Professional · Availability: {worker.availability}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Quotations" value={stats.totalQuotations || 0} icon={FileSpreadsheet} color="indigo" />
          <StatCard title="Pending Quotations" value={stats.pendingQuotations || 0} icon={Clock} color="amber" />
          <StatCard title="Accepted Quotes" value={stats.acceptedQuotations || 0} icon={CheckCircle2} color="purple" />
          <StatCard title="Active Jobs" value={stats.activeJobs || 0} icon={Briefcase} color="blue" />
          <StatCard title="Completed Jobs" value={stats.completedJobs || 0} icon={CheckCircle2} color="emerald" />
          <StatCard title="Total Earnings" value={`₹${stats.totalEarnings || 0}`} icon={Wallet} color="indigo" />
          <StatCard
            title="Average Rating"
            value={`${Number(stats.averageRating || 0).toFixed(1)} ★`}
            subtitle={`${stats.totalReviews || 0} reviews`}
            icon={Star}
            color="amber"
          />
        </div>

        <Card
          title="Recent Job Requests in Your Categories"
          action={
            <Link to="/worker/jobs" className="text-xs font-bold text-indigo-700 hover:underline">
              See All Jobs
            </Link>
          }
        >
          {data?.recentJobRequests?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentJobRequests.map((job) => (
                <div key={job._id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-700">{job.bookingNumber}</span>
                      <StatusBadge status={job.status} />
                    </div>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{job.title}</p>
                    <p className="text-xs text-slate-500">
                      {job.category?.name} · {job.serviceLocation?.city} · Budget ₹{job.budget}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/worker/jobs/${job._id}`}>
                      <Button size="sm" variant="outline">
                        View Job
                      </Button>
                    </Link>
                    <Link to={`/worker/jobs/${job._id}/quote`}>
                      <Button size="sm">Submit Quote</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No open job requests matching your categories right now.</p>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default WorkerDashboard;
