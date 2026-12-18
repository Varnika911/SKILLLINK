import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Button from '../../components/Button';
import RatingStars from '../../components/RatingStars';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const RatingsReviews = () => {
  const [searchParams] = useSearchParams();
  const [eligibleBookings, setEligibleBookings] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [bookingId, setBookingId] = useState(searchParams.get('bookingId') || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, rRes] = await Promise.all([api.get('/bookings?status=Completed'), api.get('/reviews/my')]);
      const completed = (bRes.data.data || []).filter((b) => !b.hasReview && b.worker);
      setEligibleBookings(completed);
      if (!bookingId && completed.length > 0) setBookingId(completed[0]._id);
      setMyReviews(rRes.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookingId) return showToast('Please select a completed booking', 'error');
    setSubmitting(true);
    try {
      await api.post('/reviews', { bookingId, rating, comment });
      showToast('Review submitted! Thank you for your feedback.');
      setComment('');
      setBookingId('');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Ratings & Reviews" subtitle="Rate completed services and view your submitted reviews">
      {loading ? (
        <Loader text="Loading reviews..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Write a Review" subtitle="Only completed, unreviewed bookings appear here">
            {eligibleBookings.length === 0 ? (
              <p className="text-sm text-slate-500">All your completed bookings have been reviewed.</p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Select
                  label="Select Completed Booking"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  options={eligibleBookings.map((b) => ({
                    value: b._id,
                    label: `${b.bookingNumber} - ${b.title} (${b.worker?.user?.name || 'Worker'})`
                  }))}
                  required
                />
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    Your Rating
                  </label>
                  <RatingStars rating={rating} size={24} interactive onChange={setRating} />
                </div>
                <Textarea
                  label="Review Comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with punctuality, quality, and professionalism..."
                  required
                />
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </form>
            )}
          </Card>

          <Card title={`Your Submitted Reviews (${myReviews.length})`}>
            {myReviews.length === 0 ? (
              <p className="text-sm text-slate-500">You have not submitted any reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {myReviews.map((rev) => (
                  <div key={rev._id} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm text-slate-900">{rev.workerUser?.name}</p>
                      <RatingStars rating={rev.rating} size={14} />
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{rev.booking?.title}</p>
                    <p className="text-sm text-slate-700 mt-2">{rev.comment}</p>
                    {rev.workerReply && (
                      <p className="text-xs bg-indigo-50 text-indigo-800 p-2.5 rounded-lg mt-2">
                        <strong>Worker Reply:</strong> {rev.workerReply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
};

export default RatingsReviews;
