import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import RatingStars from '../../components/RatingStars';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CustomerReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [replyMap, setReplyMap] = useState({});
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/reviews/my');
      setReviews(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleReply = async (id) => {
    const workerReply = replyMap[id];
    if (!workerReply?.trim()) return;
    try {
      await api.patch(`/reviews/${id}/reply`, { workerReply });
      showToast('Reply published!');
      loadReviews();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save reply', 'error');
    }
  };

  return (
    <DashboardLayout title="Customer Reviews" subtitle="Ratings and feedback received from completed bookings">
      {loading ? (
        <Loader text="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="Completed bookings reviewed by customers will appear here." />
      ) : (
        <div className="space-y-4 max-w-3xl">
          {reviews.map((rev) => (
            <Card key={rev._id}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-bold text-slate-900">{rev.customer?.name}</p>
                  <p className="text-xs text-slate-500">
                    {rev.booking?.bookingNumber} · {rev.booking?.title}
                  </p>
                </div>
                <RatingStars rating={rev.rating} />
              </div>
              <p className="text-sm text-slate-700 mt-2">{rev.comment}</p>
              {rev.workerReply ? (
                <div className="mt-3 p-3 rounded-xl bg-indigo-50 text-xs text-indigo-900">
                  <strong>Your Reply:</strong> {rev.workerReply}
                </div>
              ) : (
                <div className="mt-4 flex gap-2">
                  <Input
                    placeholder="Write a polite thank-you or response..."
                    value={replyMap[rev._id] || ''}
                    onChange={(e) => setReplyMap((m) => ({ ...m, [rev._id]: e.target.value }))}
                  />
                  <Button size="sm" onClick={() => handleReply(rev._id)}>
                    Reply
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default CustomerReviews;
