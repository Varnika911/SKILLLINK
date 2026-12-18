import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Check, X, RefreshCw, BadgeCheck, Clock, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import RatingStars from '../../components/RatingStars';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Textarea from '../../components/Textarea';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ViewQuotations = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revisionModal, setRevisionModal] = useState({ open: false, quotationId: null, counterPrice: '', note: '' });
  const { showToast } = useToast();
  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, qRes] = await Promise.all([
        api.get(`/bookings/${bookingId}`),
        api.get(`/quotations/booking/${bookingId}`)
      ]);
      setBooking(bRes.data.data);
      setQuotations(qRes.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDecision = async (quotationId, decision, customerNote = '') => {
    try {
      await api.patch(`/quotations/${quotationId}/respond`, { decision, customerNote });
      showToast(
        decision === 'accept'
          ? 'Quotation accepted! Booking is now Confirmed.'
          : decision === 'reject'
          ? 'Quotation rejected.'
          : 'Revision requested from worker.'
      );
      if (decision === 'accept') {
        navigate(`/customer/bookings/${bookingId}`);
      } else {
        loadData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Compare Quotations"
      subtitle={booking ? `${booking.bookingNumber} · ${booking.title} (Budget: ₹${booking.budget})` : ''}
      action={
        <Link to={`/customer/bookings/${bookingId}`}>
          <Button variant="outline" size="sm">
            <ArrowLeft size={15} /> Booking Details
          </Button>
        </Link>
      }
    >
      {loading ? (
        <Loader text="Loading quotations..." />
      ) : quotations.length === 0 ? (
        <EmptyState
          title="No quotations received yet"
          description="Verified workers in this category have been notified. Check back shortly."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {quotations.map((q) => {
            const w = q.worker || {};
            const wu = w.user || {};
            const canAct = ['Pending', 'Revision Requested'].includes(q.status) && ['Pending', 'Quotation Received'].includes(booking?.status);
            return (
              <Card key={q._id}>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-brand text-white font-bold flex items-center justify-center">
                      {(wu.name || 'W')[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Link to={`/workers/${w._id}`} className="font-bold text-slate-900 hover:text-indigo-700">
                          {wu.name}
                        </Link>
                        {w.isVerified && <BadgeCheck size={16} className="text-blue-600" />}
                      </div>
                      <RatingStars rating={w.averageRating} totalReviews={w.totalReviews} size={13} />
                    </div>
                  </div>
                  <StatusBadge status={q.status} />
                </div>

                <div className="bg-indigo-50/70 rounded-xl p-4 mb-4 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-[11px] text-slate-500 uppercase font-semibold">Base Price</p>
                    <p className="font-bold text-slate-900">₹{q.proposedPrice}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 uppercase font-semibold">Extras</p>
                    <p className="font-bold text-slate-900">₹{q.additionalCharges}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-indigo-700 uppercase font-semibold">Total</p>
                    <p className="font-extrabold text-indigo-800 text-lg">₹{q.totalAmount}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 mb-3">{q.workDescription}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                  <span className="flex items-center gap-1">
                    <Clock size={14} /> Est. Time: <strong>{q.estimatedCompletionTime}</strong>
                  </span>
                  <span>Valid until {new Date(q.validUntil).toLocaleDateString()}</span>
                </div>

                {q.customerNote && (
                  <p className="text-xs bg-amber-50 text-amber-800 p-2.5 rounded-lg mb-4">
                    Your note: {q.customerNote}
                  </p>
                )}

                {canAct && (
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                    <Button size="sm" variant="success" onClick={() => handleDecision(q._id, 'accept')}>
                      <Check size={14} /> Accept & Confirm
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRevisionModal({ open: true, quotationId: q._id, counterPrice: '', note: '' })}
                    >
                      <RefreshCw size={14} /> Negotiate / Revise
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDecision(q._id, 'reject')}>
                      <X size={14} /> Reject
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={revisionModal.open}
        onClose={() => setRevisionModal({ open: false, quotationId: null, counterPrice: '', note: '' })}
        title="Negotiate Price / Request Revision"
        footer={
          <>
            <Button variant="outline" onClick={() => setRevisionModal({ open: false, quotationId: null, counterPrice: '', note: '' })}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                const combinedNote = revisionModal.counterPrice
                  ? `Counter-offer: ₹${revisionModal.counterPrice}. ${revisionModal.note}`.trim()
                  : revisionModal.note;
                await handleDecision(revisionModal.quotationId, 'request_revision', combinedNote);
                setRevisionModal({ open: false, quotationId: null, counterPrice: '', note: '' });
              }}
            >
              Send Negotiation Request
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Proposed Counter-Offer Price (₹, Optional)"
            type="number"
            min="1"
            value={revisionModal.counterPrice}
            onChange={(e) => setRevisionModal((p) => ({ ...p, counterPrice: e.target.value }))}
            placeholder="e.g. 1800"
          />
          <Textarea
            label="Negotiation / Revision Message"
            value={revisionModal.note}
            onChange={(e) => setRevisionModal((p) => ({ ...p, note: e.target.value }))}
            placeholder="e.g. Could you include material costs or adjust the quote to fit my budget?"
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default ViewQuotations;
