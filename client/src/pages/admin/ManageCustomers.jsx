import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ManageCustomers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/users?role=customer&search=${encodeURIComponent(search)}`);
      setUsers(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const toggleSuspend = async (user) => {
    try {
      await api.patch(`/admin/users/${user._id}/status`, {
        isSuspended: !user.isSuspended,
        suspensionReason: !user.isSuspended ? 'Suspended by administrator' : ''
      });
      showToast(user.isSuspended ? 'Customer activated' : 'Customer suspended');
      loadCustomers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Manage Customers" subtitle="View registered customers and manage account status">
      <div className="mb-5 max-w-md">
        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers by name, email, city..." />
      </div>

      {loading ? (
        <Loader text="Loading customers..." />
      ) : (
        <Table
          headers={['Name', 'Email', 'Phone', 'City', 'Status', 'Joined', 'Action']}
          data={users}
          emptyMessage="No customers found."
          renderRow={(u) => (
            <tr key={u._id} className="hover:bg-slate-50">
              <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{u.name}</td>
              <td className="px-5 py-3.5 text-sm text-slate-600">{u.email}</td>
              <td className="px-5 py-3.5 text-xs text-slate-600">{u.phone || '—'}</td>
              <td className="px-5 py-3.5 text-xs text-slate-600">{u.location?.city || '—'}</td>
              <td className="px-5 py-3.5">
                <Badge variant={u.isSuspended ? 'danger' : 'success'}>
                  {u.isSuspended ? 'Suspended' : 'Active'}
                </Badge>
              </td>
              <td className="px-5 py-3.5 text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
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
          )}
        />
      )}
    </DashboardLayout>
  );
};

export default ManageCustomers;
