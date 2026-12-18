import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, IndianRupee, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/bookings/${id}`)
      .then((res) => setJob(res.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout title="Job Details">
        <Loader text="Loading job details..." />
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout title="Job Not Found">
        <p className="text-sm text-slate-500">Job not found.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={job.title}
      subtitle={`${job.bookingNumber} · ${job.category?.name}`}
      action={
        <Link to="/worker/jobs">
          <Button variant="outline" size="sm">
            <ArrowLeft size={14} /> Back to Jobs
          </Button>
        </Link>
      }
    >
      <div className="max-w-3xl space-y-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-600">Customer: {job.customer?.name}</span>
            <StatusBadge status={job.status} />
          </div>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{job.description}</p>
          {job.additionalRequirements && (
            <div className="mt-4 p-3 rounded-xl bg-amber-50 text-xs text-amber-800">
              <strong>Special Requirements:</strong> {job.additionalRequirements}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-slate-100 text-sm">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-indigo-600" />
              <span>
                {job.serviceLocation?.address}, {job.serviceLocation?.city}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-purple-600" />
              <span>
                {new Date(job.preferredDate).toLocaleDateString()} · {job.preferredTime}
              </span>
            </div>
            <div className="flex items-center gap-2 font-bold text-indigo-800">
              <IndianRupee size={16} />
              <span>Customer Budget: ₹{job.budget}</span>
            </div>
          </div>

          {['Pending', 'Quotation Received'].includes(job.status) && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <Link to={`/worker/jobs/${job._id}/quote`}>
                <Button>Submit Price Quotation</Button>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default JobDetails;
