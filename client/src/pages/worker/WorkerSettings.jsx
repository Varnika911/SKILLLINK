import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Select from '../../components/Select';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const WorkerSettings = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [workPrefs, setWorkPrefs] = useState({
    availability: 'Available',
    serviceRadiusKm: 15,
    startTime: '09:00',
    endTime: '19:00'
  });

  const [account, setAccount] = useState({
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: ''
  });

  useEffect(() => {
    api
      .get('/workers/me/profile')
      .then((res) => {
        const w = res.data.data;
        if (w) {
          setWorkPrefs({
            availability: w.availability || 'Available',
            serviceRadiusKm: w.serviceRadiusKm || 15,
            startTime: w.workingHours?.startTime || '09:00',
            endTime: w.workingHours?.endTime || '19:00'
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSavePrefs = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/workers/me/profile', {
        availability: workPrefs.availability,
        serviceRadiusKm: Number(workPrefs.serviceRadiusKm),
        workingHours: {
          days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          startTime: workPrefs.startTime,
          endTime: workPrefs.endTime
        }
      });
      await refreshUser();
      showToast('Availability & working hours saved');
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', {
        phone: account.phone,
        ...(account.newPassword
          ? { currentPassword: account.currentPassword, newPassword: account.newPassword }
          : {})
      });
      await refreshUser();
      setAccount((a) => ({ ...a, currentPassword: '', newPassword: '' }));
      showToast('Account settings updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Worker Settings">
        <Loader text="Loading settings..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Worker Settings" subtitle="Configure availability, working hours, and account security">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Work Availability & Service Hours">
          <form onSubmit={handleSavePrefs} className="space-y-4">
            <Select
              label="Current Availability"
              value={workPrefs.availability}
              onChange={(e) => setWorkPrefs({ ...workPrefs, availability: e.target.value })}
              placeholder=""
              options={[
                { value: 'Available', label: 'Available for Jobs' },
                { value: 'Busy', label: 'Busy (Limited)' },
                { value: 'Offline', label: 'Offline' }
              ]}
            />
            <Input
              label="Service Radius (km)"
              type="number"
              min="1"
              max="200"
              value={workPrefs.serviceRadiusKm}
              onChange={(e) => setWorkPrefs({ ...workPrefs, serviceRadiusKm: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Start Time"
                type="time"
                value={workPrefs.startTime}
                onChange={(e) => setWorkPrefs({ ...workPrefs, startTime: e.target.value })}
              />
              <Input
                label="End Time"
                type="time"
                value={workPrefs.endTime}
                onChange={(e) => setWorkPrefs({ ...workPrefs, endTime: e.target.value })}
              />
            </div>
            <Button type="submit" disabled={saving}>
              Save Work Settings
            </Button>
          </form>
        </Card>

        <Card title="Account Contact & Security">
          <form onSubmit={handleSaveAccount} className="space-y-4">
            <Input
              label="Phone Number"
              value={account.phone}
              onChange={(e) => setAccount({ ...account, phone: e.target.value })}
            />
            <Input
              label="Current Password"
              type="password"
              value={account.currentPassword}
              onChange={(e) => setAccount({ ...account, currentPassword: e.target.value })}
            />
            <Input
              label="New Password"
              type="password"
              value={account.newPassword}
              onChange={(e) => setAccount({ ...account, newPassword: e.target.value })}
            />
            <Button type="submit" variant="secondary" disabled={saving}>
              Update Account
            </Button>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default WorkerSettings;
