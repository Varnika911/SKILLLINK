import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  CreditCard,
  MessageSquare,
  Star,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const BookingDetails = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const loadBooking = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bookings/${id}`);
      setBooking(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const handleConfirmCompletion = async () => {
    try {
      await api.patch(`/bookings/${id}/status`, { action: 'confirm_completion' });
      showToast('Completion confirmed!');
      loadBooking();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to confirm completion', 'error');
    }
  };

  const handleCancel = async () => {
    try {
      await api.patch(`/bookings/${id}/status`, { status: 'Cancelled', cancellationReason: 'Cancelled by customer' });
      showToast('Booking cancelled');
      loadBooking();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to cancel booking', 'error');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Booking Details">
        <Loader text="Loading booking..." />
      </DashboardLayout>
    );
  }

  if (!booking) {
    return (
      <DashboardLayout title="Booking Not Found">
        <p className="text-sm text-slate-500">Booking could not be loaded.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={booking.title}
      subtitle={`${booking.bookingNumber} · ${booking.category?.name}`}
      action={
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Service Request Information">
            <p className="text-sm text-slate-700 leading-relaxed">{booking.description}</p>
            {booking.additionalRequirements && (
              <div className="mt-4 p-3 rounded-xl bg-slate-50 text-xs text-slate-600">
                <strong>Additional Requirements:</strong> {booking.additionalRequirements}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 pt-5 border-t border-slate-100 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <MapPin size={17} className="text-indigo-600 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Location</p>
                  <p>
                    {booking.serviceLocation?.address}, {booking.serviceLocation?.city} {booking.serviceLocation?.pincode}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar size={17} className="text-purple-600 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Preferred Slot</p>
                  <p>
                    {new Date(booking.preferredDate).toLocaleDateString()} at {booking.preferredTime}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Progress Timeline">
            <div className="space-y-4">
              {(booking.progressNotes || []).map((p, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.note}</p>
                    <p className="text-xs text-slate-400">
                      {p.status} · {new Date(p.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Pricing & Assigned Worker">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Budget</span>
                <span className="font-semibold">₹{booking.budget}</span>
              </div>
              {booking.agreedPrice > 0 && (
                <div className="flex justify-between text-base">
                  <span className="font-bold text-slate-800">Agreed Price</span>
                  <span className="font-extrabold text-indigo-700">₹{booking.agreedPrice}</span>
                </div>
              )}
              {booking.worker?.user ? (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs uppercase font-bold text-slate-500 mb-1">Assigned Professional</p>
                  <Link to={`/workers/${booking.worker._id}`} className="font-bold text-indigo-700 hover:underline">
                    {booking.worker.user.name}
                  </Link>
                  <p className="text-xs text-slate-500">{booking.worker.user.phone}</p>
                </div>
              ) : (
                <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl">
                  No worker assigned yet. Compare incoming quotations to confirm a professional.
                </p>
              )}
            </div>

            <div className="mt-5 space-y-2.5">
              {['Pending', 'Quotation Received'].includes(booking.status) && (
                <Button className="w-full" variant="secondary" onClick={() => navigate(`/customer/bookings/${id}/quotations`)}>
                  View & Compare Quotations
                </Button>
              )}

              {booking.workerUser && (
                <Button className="w-full" variant="outline" onClick={() => navigate(`/customer/messages?bookingId=${id}`)}>
                  <MessageSquare size={15} /> Message Worker
                </Button>
              )}

              {booking.status === 'Completed' && !booking.customerConfirmedCompletion && (
                <Button className="w-full" variant="success" onClick={handleConfirmCompletion}>
                  <CheckCircle2 size={15} /> Confirm Completion
                </Button>
              )}

              {booking.status === 'Completed' && booking.paymentStatus !== 'Paid' && (
                <Button className="w-full" variant="primary" onClick={() => navigate(`/customer/pay/${id}`)}>
                  <CreditCard size={15} /> Proceed to Payment
                </Button>
              )}

              {booking.status === 'Completed' && !booking.hasReview && (
                <Button className="w-full" variant="accent" onClick={() => navigate(`/customer/reviews?bookingId=${id}`)}>
                  <Star size={15} /> Rate & Review Worker
                </Button>
              )}

              {['Confirmed', 'In Progress', 'Completed'].includes(booking.status) && (
                <Button className="w-full" variant="outline" onClick={() => navigate(`/customer/disputes?bookingId=${id}`)}>
                  <AlertTriangle size={15} /> Raise Dispute
                </Button>
              )}

              {['Pending', 'Quotation Received', 'Confirmed'].includes(booking.status) && (
                <Button className="w-full" variant="danger" onClick={handleCancel}>
                  <XCircle size={15} /> Cancel Booking
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BookingDetails;
