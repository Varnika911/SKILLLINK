import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const DISPUTE_CATEGORIES = [
  'Service Quality',
  'Pricing / Overcharge',
  'No Show / Delay',
  'Misconduct',
  'Payment Issue',
  'Damage',
  'Other'
];

const RaiseDispute = () => {
  const [searchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [formData, setFormData] = useState({
    bookingId: searchParams.get('bookingId') || '',
    category: 'Service Quality',
    description: ''
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, dRes] = await Promise.all([api.get('/bookings'), api.get('/disputes')]);
      setBookings((bRes.data.data || []).filter((b) => b.worker));
      setDisputes(dRes.data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('bookingId', formData.bookingId);
      fd.append('category', formData.category);
      fd.append('description', formData.description);
      Array.from(files).forEach((f) => fd.append('evidence', f));

      await api.post('/disputes', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('Dispute filed successfully. Admin team notified.');
      setFormData({ bookingId: '', category: 'Service Quality', description: '' });
      setFiles([]);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to file dispute', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Disputes & Complaints" subtitle="Report booking issues and track admin resolutions">
      {loading ? (
        <Loader text="Loading disputes..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Raise a Dispute">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Select
                label="Related Booking"
                value={formData.bookingId}
                onChange={(e) => setFormData({ ...formData, bookingId: e.target.value })}
                options={bookings.map((b) => ({
                  value: b._id,
                  label: `${b.bookingNumber} - ${b.title}`
                }))}
                required
              />
              <Select
                label="Dispute Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                options={DISPUTE_CATEGORIES.map((c) => ({ value: c, label: c }))}
                required
              />
              <Textarea
                label="Describe the Issue"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Provide clear details about what went wrong..."
                required
              />
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Supporting Evidence (Optional images/PDF)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={(e) => setFiles(e.target.files)}
                  className="text-xs text-slate-600"
                />
              </div>
              <Button type="submit" variant="danger" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Dispute'}
              </Button>
            </form>
          </Card>

          <Card title={`My Disputes (${disputes.length})`}>
            {disputes.length === 0 ? (
              <p className="text-sm text-slate-500">No disputes filed.</p>
            ) : (
              <div className="space-y-4">
                {disputes.map((d) => (
                  <div key={d._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-700">{d.disputeNumber}</span>
                      <StatusBadge status={d.status} />
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      {d.category} · {d.booking?.title}
                    </p>
                    <p className="text-xs text-slate-600">{d.description}</p>
                    {d.resolutionNotes && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                        <strong>Admin Resolution:</strong> {d.resolutionNotes}
                      </div>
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

export default RaiseDispute;
