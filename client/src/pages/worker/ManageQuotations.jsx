import React, { useEffect, useState, useCallback } from 'react';
import { Edit3 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Textarea from '../../components/Textarea';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ManageQuotations = () => {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState({ open: false, item: null });
  const { showToast } = useToast();

  const loadQuotations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/quotations/my');
      setQuotations(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuotations();
  }, [loadQuotations]);

  const handleSaveEdit = async () => {
    const q = editModal.item;
    try {
      await api.put(`/quotations/${q._id}`, {
        proposedPrice: Number(q.proposedPrice),
        additionalCharges: Number(q.additionalCharges || 0),
        estimatedCompletionTime: q.estimatedCompletionTime,
        workDescription: q.workDescription
      });
      showToast('Quotation updated!');
      setEditModal({ open: false, item: null });
      loadQuotations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Manage Quotations" subtitle="Track status and revise quotations requested by customers">
      {loading ? (
        <Loader text="Loading your quotations..." />
      ) : quotations.length === 0 ? (
        <EmptyState title="No quotations submitted" description="Browse available jobs to submit your first quotation." />
      ) : (
        <div className="space-y-4">
          {quotations.map((q) => (
            <Card key={q._id}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-700">{q.booking?.bookingNumber}</span>
                    <StatusBadge status={q.status} />
                    {q.revisionCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold">
                        Revised {q.revisionCount}x
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900">{q.booking?.title}</h3>
                  <p className="text-xs text-slate-500">
                    Customer: {q.booking?.customer?.name} · Budget: ₹{q.booking?.budget} · Your Quote:{' '}
                    <strong className="text-indigo-700">₹{q.totalAmount}</strong> · Est: {q.estimatedCompletionTime}
                  </p>
                  {q.customerNote && (
                    <p className="text-xs bg-amber-50 text-amber-800 p-2 rounded-lg mt-1">
                      Customer Note: {q.customerNote}
                    </p>
                  )}
                </div>
                {['Pending', 'Revision Requested'].includes(q.status) && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditModal({ open: true, item: { ...q } })}
                  >
                    <Edit3 size={14} /> Edit Quotation
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, item: null })}
        title="Update Quotation"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditModal({ open: false, item: null })}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Revision</Button>
          </>
        }
      >
        {editModal.item && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Proposed Price (₹)"
                type="number"
                value={editModal.item.proposedPrice}
                onChange={(e) =>
                  setEditModal((p) => ({ ...p, item: { ...p.item, proposedPrice: e.target.value } }))
                }
              />
              <Input
                label="Additional Charges (₹)"
                type="number"
                value={editModal.item.additionalCharges}
                onChange={(e) =>
                  setEditModal((p) => ({ ...p, item: { ...p.item, additionalCharges: e.target.value } }))
                }
              />
            </div>
            <Input
              label="Estimated Time"
              value={editModal.item.estimatedCompletionTime}
              onChange={(e) =>
                setEditModal((p) => ({ ...p, item: { ...p.item, estimatedCompletionTime: e.target.value } }))
              }
            />
            <Textarea
              label="Work Description"
              value={editModal.item.workDescription}
              onChange={(e) =>
                setEditModal((p) => ({ ...p, item: { ...p.item, workDescription: e.target.value } }))
              }
            />
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default ManageQuotations;
