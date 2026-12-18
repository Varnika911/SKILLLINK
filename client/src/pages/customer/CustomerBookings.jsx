import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, MessageSquare, FileText, CreditCard, Star } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';

const STATUS_TABS = ['All', 'Pending', 'Quotation Received', 'Confirmed', 'In Progress', 'Completed', 'Disputed', 'Cancelled'];

const CustomerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    const url = statusFilter === 'All' ? '/bookings' : `/bookings?status=${encodeURIComponent(statusFilter)}`;
    api
      .get(url)
      .then((res) => setBookings(res.data.data || []))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <DashboardLayout
      title="My Bookings"
      subtitle="Track service requests, compare quotations, pay, and review completed jobs"
      action={
        <Link to="/customer/request">
          <Button size="sm">
            <PlusCircle size={16} /> New Request
          </Button>
        </Link>
      }
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === tab
                ? 'bg-indigo-700 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader text="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings in this status"
          description="Create a service request to receive quotations from verified workers."
          actionText="Create Service Request"
          onAction={() => navigate('/customer/request')}
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b._id}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-indigo-700">{b.bookingNumber}</span>
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{b.title}</h3>
                  <p className="text-xs text-slate-500">
                    {b.category?.name} · {b.serviceLocation?.city} · Scheduled{' '}
                    {new Date(b.preferredDate).toLocaleDateString()} at {b.preferredTime}
                  </p>
                  <p className="text-xs text-slate-600">
                    Budget: ₹{b.budget}
                    {b.agreedPrice > 0 && <span className="font-bold text-indigo-700 ml-2">· Agreed: ₹{b.agreedPrice}</span>}
                    {b.worker?.user?.name && <span className="ml-2">· Worker: {b.worker.user.name}</span>}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link to={`/customer/bookings/${b._id}`}>
                    <Button size="sm" variant="outline">
                      <FileText size={14} /> Details
                    </Button>
                  </Link>
                  {['Pending', 'Quotation Received'].includes(b.status) && (
                    <Link to={`/customer/bookings/${b._id}/quotations`}>
                      <Button size="sm" variant="secondary">
                        Quotes ({b.quotationsCount || 0})
                      </Button>
                    </Link>
                  )}
                  {b.workerUser && (
                    <Link to={`/customer/messages?bookingId=${b._id}`}>
                      <Button size="sm" variant="outline">
                        <MessageSquare size={14} /> Chat
                      </Button>
                    </Link>
                  )}
                  {b.status === 'Completed' && b.paymentStatus !== 'Paid' && (
                    <Link to={`/customer/pay/${b._id}`}>
                      <Button size="sm" variant="primary">
                        <CreditCard size={14} /> Pay Now
                      </Button>
                    </Link>
                  )}
                  {b.status === 'Completed' && !b.hasReview && (
                    <Link to={`/customer/reviews?bookingId=${b._id}`}>
                      <Button size="sm" variant="accent">
                        <Star size={14} /> Review
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default CustomerBookings;
