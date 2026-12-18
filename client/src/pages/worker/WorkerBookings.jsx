import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Play, CheckCircle2, MessageSquare, XCircle, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const WorkerBookings = ({
  pageTitle = 'Customer Bookings',
  pageSubtitle = 'Manage assigned bookings, update job progress, and mark services complete',
  statusQuery = ''
}) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteModal, setNoteModal] = useState({ open: false, bookingId: null, note: '' });
  const { showToast } = useToast();

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const url = statusQuery ? `/bookings?status=${encodeURIComponent(statusQuery)}` : '/bookings';
      const res = await api.get(url);
      setBookings(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [statusQuery]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const updateJob = async (id, payload, msg) => {
    try {
      await api.patch(`/bookings/${id}/status`, payload);
      showToast(msg);
      loadBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <DashboardLayout title={pageTitle} subtitle={pageSubtitle}>
      {loading ? (
        <Loader text="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState title="No jobs in this list" description="Assigned bookings matching this view will appear here." />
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
                  <p className="text-xs text-slate-600">
                    Customer: <strong>{b.customer?.name}</strong> ({b.customer?.phone || b.customer?.email}) ·{' '}
                    {b.serviceLocation?.address}, {b.serviceLocation?.city}
                  </p>
                  <p className="text-xs text-slate-500">
                    Agreed Price: <strong className="text-indigo-700">₹{b.agreedPrice}</strong> · Slot:{' '}
                    {new Date(b.preferredDate).toLocaleDateString()} {b.preferredTime}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {b.status === 'Confirmed' && !b.workerAccepted && (
                    <>
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => updateJob(b._id, { action: 'worker_accept' }, 'Booking accepted!')}
                      >
                        <CheckCircle2 size={14} /> Accept Work
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => updateJob(b._id, { action: 'worker_reject' }, 'Booking declined')}
                      >
                        <XCircle size={14} /> Decline
                      </Button>
                    </>
                  )}

                  {b.status === 'Confirmed' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => updateJob(b._id, { status: 'In Progress' }, 'Job marked In Progress!')}
                    >
                      <Play size={14} /> Start Job
                    </Button>
                  )}

                  {b.status === 'In Progress' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setNoteModal({ open: true, bookingId: b._id, note: '' })}
                      >
                        <PlusCircle size={14} /> Add Progress Update
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => updateJob(b._id, { status: 'Completed' }, 'Job marked Completed!')}
                      >
                        <CheckCircle2 size={14} /> Mark Completed
                      </Button>
                    </>
                  )}

                  <Link to={`/worker/messages?bookingId=${b._id}`}>
                    <Button size="sm" variant="outline">
                      <MessageSquare size={14} /> Message
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={noteModal.open}
        onClose={() => setNoteModal({ open: false, bookingId: null, note: '' })}
        title="Add Job Progress Note"
        footer={
          <>
            <Button variant="outline" onClick={() => setNoteModal({ open: false, bookingId: null, note: '' })}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                await updateJob(
                  noteModal.bookingId,
                  { action: 'progress_note', note: noteModal.note },
                  'Progress update added'
                );
                setNoteModal({ open: false, bookingId: null, note: '' });
              }}
            >
              Save Update
            </Button>
          </>
        }
      >
        <Input
          label="Progress Note"
          value={noteModal.note}
          onChange={(e) => setNoteModal((p) => ({ ...p, note: e.target.value }))}
          placeholder="e.g. Replaced faulty wiring and testing circuit load"
        />
      </Modal>
    </DashboardLayout>
  );
};

export default WorkerBookings;
