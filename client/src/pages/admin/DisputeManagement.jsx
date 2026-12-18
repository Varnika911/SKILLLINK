import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Loader from '../../components/Loader';
import api, { resolveFileUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const DisputeManagement = () => {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, dispute: null, status: 'Resolved', resolutionNotes: '', restoreBookingStatus: 'Completed' });
  const { showToast } = useToast();

  const loadDisputes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/disputes');
      setDisputes(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDisputes();
  }, [loadDisputes]);

  const handleResolve = async () => {
    try {
      await api.patch(`/disputes/${modal.dispute._id}`, {
        status: modal.status,
        resolutionNotes: modal.resolutionNotes,
        restoreBookingStatus: ['Resolved', 'Closed'].includes(modal.status) ? modal.restoreBookingStatus : undefined
      });
      showToast('Dispute updated successfully');
      setModal({ open: false, dispute: null, status: 'Resolved', resolutionNotes: '', restoreBookingStatus: 'Completed' });
      loadDisputes();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update dispute', 'error');
    }
  };

  return (
    <DashboardLayout title="Dispute Management" subtitle="Investigate customer/worker complaints, add resolution notes, and close cases">
      {loading ? (
        <Loader text="Loading disputes..." />
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <Card key={d._id}>
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-700">{d.disputeNumber}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <h3 className="font-bold text-slate-900">
                    {d.category} · {d.booking?.title} ({d.booking?.bookingNumber})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Raised by: <strong>{d.raisedBy?.name}</strong> ({d.raisedBy?.role}) · Against: {d.againstUser?.name || 'N/A'}
                  </p>
                  <p className="text-sm text-slate-700 mt-1">{d.description}</p>

                  {d.evidenceFiles?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {d.evidenceFiles.map((f, idx) => (
                        <a
                          key={idx}
                          href={resolveFileUrl(f.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-indigo-700 underline"
                        >
                          Evidence: {f.fileName}
                        </a>
                      ))}
                    </div>
                  )}

                  {d.resolutionNotes && (
                    <p className="text-xs bg-emerald-50 text-emerald-800 p-2.5 rounded-lg mt-2">
                      <strong>Resolution:</strong> {d.resolutionNotes}
                    </p>
                  )}
                </div>

                <Button
                  size="sm"
                  onClick={() =>
                    setModal({
                      open: true,
                      dispute: d,
                      status: d.status === 'Open' ? 'Under Investigation' : 'Resolved',
                      resolutionNotes: d.resolutionNotes || '',
                      restoreBookingStatus: 'Completed'
                    })
                  }
                >
                  Manage Case
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, dispute: null, status: 'Resolved', resolutionNotes: '', restoreBookingStatus: 'Completed' })}
        title={`Manage Dispute ${modal.dispute?.disputeNumber || ''}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setModal({ open: false, dispute: null })}>
              Cancel
            </Button>
            <Button onClick={handleResolve}>Save Decision</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Dispute Status"
            value={modal.status}
            onChange={(e) => setModal((m) => ({ ...m, status: e.target.value }))}
            placeholder=""
            options={[
              { value: 'Open', label: 'Open' },
              { value: 'Under Investigation', label: 'Under Investigation' },
              { value: 'Resolved', label: 'Resolved' },
              { value: 'Closed', label: 'Closed' }
            ]}
          />
          {['Resolved', 'Closed'].includes(modal.status) && (
            <Select
              label="Update Related Booking Status"
              value={modal.restoreBookingStatus}
              onChange={(e) => setModal((m) => ({ ...m, restoreBookingStatus: e.target.value }))}
              placeholder=""
              options={[
                { value: 'Completed', label: 'Completed' },
                { value: 'Cancelled', label: 'Cancelled' }
              ]}
            />
          )}
          <Textarea
            label="Resolution Notes"
            value={modal.resolutionNotes}
            onChange={(e) => setModal((m) => ({ ...m, resolutionNotes: e.target.value }))}
            placeholder="Document investigation findings and resolution steps..."
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default DisputeManagement;
