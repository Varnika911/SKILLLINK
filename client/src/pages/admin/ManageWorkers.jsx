import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ManageWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/users?role=worker&search=${encodeURIComponent(search)}`);
      setWorkers(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadWorkers();
  }, [loadWorkers]);

  const toggleSuspend = async (user) => {
    try {
      await api.patch(`/admin/users/${user._id}/status`, {
        isSuspended: !user.isSuspended,
        suspensionReason: !user.isSuspended ? 'Suspended by administrator' : ''
      });
      showToast(user.isSuspended ? 'Worker activated' : 'Worker suspended');
      loadWorkers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Manage Workers" subtitle="Monitor registered service providers, verification state, and account status">
      <div className="mb-5 max-w-md">
        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search workers..." />
      </div>

      {loading ? (
        <Loader text="Loading workers..." />
      ) : (
        <Table
          headers={['Worker', 'Categories', 'City', 'Verification', 'Rating / Jobs', 'Account', 'Action']}
          data={workers}
          emptyMessage="No workers found."
          renderRow={(u) => {
            const wp = u.workerProfile || {};
            return (
              <tr key={u._id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5">
                  <p className="text-sm font-bold text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  {(wp.categories || []).map((c) => c.name).join(', ') || '—'}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{wp.primaryCity || '—'}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={wp.verificationStatus || 'Pending'} />
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-700">
                  {Number(wp.averageRating || 0).toFixed(1)} ★ ({wp.completedJobsCount || 0} jobs)
                </td>
                <td className="px-5 py-3.5">
                  <Badge variant={u.isSuspended ? 'danger' : 'success'}>
                    {u.isSuspended ? 'Suspended' : 'Active'}
                  </Badge>
                </td>
                <td className="px-5 py-3.5">
                  <Button
                    size="sm"
                    variant={u.isSuspended ? 'success' : 'danger'}
                    onClick={() => toggleSuspend(u)}
                  >
                    {u.isSuspended ? 'Activate' : 'Suspend'}
                  </Button>
                </td>
              </tr>
            );
          }}
        />
      )}
    </DashboardLayout>
  );
};

export default ManageWorkers;
