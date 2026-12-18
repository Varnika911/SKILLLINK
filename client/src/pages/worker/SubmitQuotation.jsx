import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Textarea from '../../components/Textarea';
import Button from '../../components/Button';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const SubmitQuotation = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [workerProfile, setWorkerProfile] = useState(null);
  const [formData, setFormData] = useState({
    proposedPrice: '',
    additionalCharges: '0',
    estimatedCompletionTime: '2 hours',
    workDescription: '',
    validUntil: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  });
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get(`/bookings/${id}`), api.get('/workers/me/profile')]).then(([bRes, wRes]) => {
      const b = bRes.data.data;
      setJob(b);
      setWorkerProfile(wRes.data.data);
      setFormData((p) => ({ ...p, proposedPrice: String(b.budget || '') }));
    });
  }, [id]);

  const total = Number(formData.proposedPrice || 0) + Number(formData.additionalCharges || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/quotations', {
        bookingId: id,
        proposedPrice: Number(formData.proposedPrice),
        additionalCharges: Number(formData.additionalCharges || 0),
        estimatedCompletionTime: formData.estimatedCompletionTime,
        workDescription: formData.workDescription,
        validUntil: formData.validUntil
      });
      showToast('Quotation submitted successfully!');
      navigate('/worker/quotations');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit quotation', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Submit Price Quotation"
      subtitle={job ? `For ${job.bookingNumber} · ${job.title} (Customer Budget: ₹${job.budget})` : ''}
    >
      <div className="max-w-2xl space-y-4">
        {workerProfile && !workerProfile.isVerified && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-amber-600 shrink-0" size={20} />
              <p className="text-xs text-amber-800 font-medium">
                Your worker profile is currently <strong>{workerProfile.verificationStatus}</strong>. Administrator approval is required before submitting quotations.
              </p>
            </div>
            <Link to="/worker/documents">
              <Button size="sm">Upload Docs</Button>
            </Link>
          </div>
        )}
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Proposed Base Price (₹)"
                type="number"
                min="1"
                value={formData.proposedPrice}
                onChange={(e) => setFormData({ ...formData, proposedPrice: e.target.value })}
                required
              />
              <Input
                label="Additional / Material Charges (₹)"
                type="number"
                min="0"
                value={formData.additionalCharges}
                onChange={(e) => setFormData({ ...formData, additionalCharges: e.target.value })}
              />
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-50 text-indigo-900 flex justify-between items-center text-sm font-bold">
              <span>Total Quotation Amount</span>
              <span className="text-lg">₹{total}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Estimated Completion Time"
                value={formData.estimatedCompletionTime}
                onChange={(e) => setFormData({ ...formData, estimatedCompletionTime: e.target.value })}
                placeholder="e.g. 2.5 hours"
                required
              />
              <Input
                label="Quotation Valid Until"
                type="date"
                value={formData.validUntil}
                onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                required
              />
            </div>

            <Textarea
              label="Work Description & Scope"
              value={formData.workDescription}
              onChange={(e) => setFormData({ ...formData, workDescription: e.target.value })}
              placeholder="Explain what is included, materials/parts covered, and warranty..."
              required
            />

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || (workerProfile && !workerProfile.isVerified)}>
                {submitting ? 'Submitting...' : 'Send Quotation'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SubmitQuotation;
