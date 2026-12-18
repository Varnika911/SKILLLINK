import React, { useEffect, useState, useCallback } from 'react';
import { Check, X, FileText } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Textarea from '../../components/Textarea';
import Loader from '../../components/Loader';
import api, { resolveFileUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const WorkerVerification = () => {
  const [workers, setWorkers] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState({ open: false, workerId: null, decision: 'approve', notes: '' });
  const { showToast } = useToast();

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const url = filter ? `/admin/workers/verifications?status=${encodeURIComponent(filter)}` : '/admin/workers/verifications';
      const res = await api.get(url);
      setWorkers(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleVerify = async () => {
    try {
      await api.patch(`/admin/workers/${reviewModal.workerId}/verify`, {
        decision: reviewModal.decision,
        notes: reviewModal.notes
      });
      showToast(`Worker ${reviewModal.decision === 'approve' ? 'approved' : 'rejected'}!`);
      setReviewModal({ open: false, workerId: null, decision: 'approve', notes: '' });
      loadQueue();
    } catch (err) {
      showToast(err.response?.data?.message || 'Verification action failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Worker Verification" subtitle="Review uploaded IDs/certificates and approve or reject worker applications">
      <div className="flex flex-wrap gap-2 mb-6">
        {['', 'Under Review', 'Pending', 'Approved', 'Rejected'].map((st) => (
          <button
            key={st || 'all'}
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
              filter === st ? 'bg-indigo-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {st || 'All Workers'}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader text="Loading verification queue..." />
      ) : (
        <div className="space-y-4">
          {workers.map((w) => (
            <Card key={w._id}>
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-bold text-slate-900">{w.user?.name}</h3>
                    <StatusBadge status={w.verificationStatus} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {w.user?.email} · {w.user?.phone} · {w.primaryCity} · {w.experienceYears} yrs exp
                  </p>
                  <p className="text-sm text-indigo-700 font-medium">{w.headline}</p>

                  <div className="pt-2">
                    <p className="text-xs font-bold uppercase text-slate-500 mb-1.5">
                      Uploaded Documents ({w.documents?.length || 0})
                    </p>
                    {w.documents?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {w.documents.map((d) => (
                          <a
                            key={d._id}
                            href={resolveFileUrl(d.fileUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-xs font-semibold text-slate-700 hover:text-indigo-700"
                          >
                            <FileText size={13} /> {d.title} ({d.docType})
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No documents uploaded yet.</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() =>
                      setReviewModal({ open: true, workerId: w._id, decision: 'approve', notes: 'Documents verified and approved.' })
                    }
                  >
                    <Check size={14} /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      setReviewModal({ open: true, workerId: w._id, decision: 'reject', notes: '' })
                    }
                  >
                    <X size={14} /> Reject
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={reviewModal.open}
        onClose={() => setReviewModal({ open: false, workerId: null, decision: 'approve', notes: '' })}
        title={reviewModal.decision === 'approve' ? 'Approve Worker Verification' : 'Reject Worker Verification'}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setReviewModal({ open: false, workerId: null, decision: 'approve', notes: '' })}
            >
              Cancel
            </Button>
            <Button variant={reviewModal.decision === 'approve' ? 'success' : 'danger'} onClick={handleVerify}>
              Confirm {reviewModal.decision === 'approve' ? 'Approval' : 'Rejection'}
            </Button>
          </>
        }
      >
        <Textarea
          label="Verification Notes"
          value={reviewModal.notes}
          onChange={(e) => setReviewModal((p) => ({ ...p, notes: e.target.value }))}
          placeholder="Add notes for the worker..."
        />
      </Modal>
    </DashboardLayout>
  );
};

export default WorkerVerification;
