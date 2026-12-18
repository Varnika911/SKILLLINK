import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';

const BookingManagement = ({
  pageTitle = 'Booking Management',
  pageSubtitle = 'Monitor all service requests, quotations, and confirmed bookings',
  defaultStatus = ''
}) => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState(defaultStatus);
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const url = statusFilter ? `/bookings?status=${encodeURIComponent(statusFilter)}` : '/bookings';
      const res = await api.get(url);
      setBookings(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  return (
    <DashboardLayout title={pageTitle} subtitle={pageSubtitle}>
      <div className="flex flex-wrap gap-2 mb-5">
        {['', 'Pending', 'Quotation Received', 'Confirmed', 'In Progress', 'Completed', 'Disputed', 'Cancelled'].map(
          (st) => (
            <button
              key={st || 'all'}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                statusFilter === st ? 'bg-indigo-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {st || 'All'}
            </button>
          )
        )}
      </div>

      {loading ? (
        <Loader text="Loading bookings..." />
      ) : (
        <Table
          headers={['Booking #', 'Title & Category', 'Customer', 'Worker', 'Amount', 'Status', 'Payment']}
          data={bookings}
          emptyMessage="No bookings found."
          renderRow={(b) => (
            <tr key={b._id} className="hover:bg-slate-50">
              <td className="px-5 py-3.5 text-xs font-bold text-indigo-700">{b.bookingNumber}</td>
              <td className="px-5 py-3.5">
                <p className="text-sm font-bold text-slate-900">{b.title}</p>
                <p className="text-xs text-slate-500">
                  {b.category?.name} · {b.serviceLocation?.city}
                </p>
              </td>
              <td className="px-5 py-3.5 text-sm text-slate-700">{b.customer?.name}</td>
              <td className="px-5 py-3.5 text-sm text-slate-700">{b.worker?.user?.name || 'Unassigned'}</td>
              <td className="px-5 py-3.5 text-sm font-bold text-slate-900">₹{b.agreedPrice || b.budget}</td>
              <td className="px-5 py-3.5">
                <StatusBadge status={b.status} />
              </td>
              <td className="px-5 py-3.5">
                <StatusBadge status={b.paymentStatus} />
              </td>
            </tr>
          )}
        />
      )}
    </DashboardLayout>
  );
};

export default BookingManagement;
