import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const WorkerProfileManagement = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    headline: '',
    bio: '',
    skills: '',
    categories: [],
    experienceYears: 0,
    hourlyRate: 350,
    primaryCity: '',
    lat: '',
    lng: '',
    serviceLocations: '',
    serviceRadiusKm: 15,
    availability: 'Available'
  });

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/workers/me/profile')])
      .then(([cRes, wRes]) => {
        setCategories(cRes.data.data || []);
        const w = wRes.data.data;
        if (w) {
          setFormData({
            headline: w.headline || '',
            bio: w.bio || '',
            skills: (w.skills || []).join(', '),
            categories: (w.categories || []).map((c) => c._id || c),
            experienceYears: w.experienceYears || 0,
            hourlyRate: w.hourlyRate || 350,
            primaryCity: w.primaryCity || '',
            lat: w.geo?.lat ?? '',
            lng: w.geo?.lng ?? '',
            serviceLocations: (w.serviceLocations || []).join(', '),
            serviceRadiusKm: w.serviceRadiusKm || 15,
            availability: w.availability || 'Available'
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleCategory = (id) => {
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.includes(id)
        ? prev.categories.filter((c) => c !== id)
        : [...prev.categories, id]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/workers/me/profile', {
        ...formData,
        geo:
          formData.lat !== '' && formData.lng !== ''
            ? { lat: Number(formData.lat), lng: Number(formData.lng) }
            : undefined
      });
      await refreshUser();
      showToast('Professional profile updated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Worker Profile Management">
        <Loader text="Loading profile..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Worker Profile Management"
      subtitle="Keep your skills, service categories, experience, and availability up to date"
    >
      <div className="max-w-3xl">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Professional Headline"
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              required
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                Service Categories
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const selected = formData.categories.includes(cat._id);
                  return (
                    <button
                      type="button"
                      key={cat._id}
                      onClick={() => toggleCategory(cat._id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        selected
                          ? 'bg-indigo-700 text-white border-indigo-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <Input
              label="Skills & Specializations (comma-separated)"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              placeholder="House Wiring, MCB Panel, Smart Home"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Experience (Years)"
                type="number"
                min="0"
                value={formData.experienceYears}
                onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
              />
              <Input
                label="Hourly Rate (₹)"
                type="number"
                min="50"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
              />
              <Select
                label="Availability"
                value={formData.availability}
                onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                placeholder=""
                options={[
                  { value: 'Available', label: 'Available' },
                  { value: 'Busy', label: 'Busy' },
                  { value: 'Offline', label: 'Offline' }
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Primary City"
                value={formData.primaryCity}
                onChange={(e) => setFormData({ ...formData, primaryCity: e.target.value })}
              />
              <Input
                label="Service Areas (comma-separated)"
                value={formData.serviceLocations}
                onChange={(e) => setFormData({ ...formData, serviceLocations: e.target.value })}
                className="sm:col-span-1"
              />
              <Input
                label="Service Radius (km)"
                type="number"
                min="1"
                value={formData.serviceRadiusKm}
                onChange={(e) => setFormData({ ...formData, serviceRadiusKm: e.target.value })}
              />
            </div>

            <div className="p-4 rounded-lg bg-[#F4F3F1] dark:bg-[#26221E] border border-[#E6E2DC] dark:border-[#36302A] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C5750] dark:text-[#B5AEA5]">
                  GPS Coordinates (for Nearest-Worker Discovery)
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!navigator.geolocation) return showToast('Geolocation not supported', 'error');
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        setFormData((p) => ({
                          ...p,
                          lat: pos.coords.latitude.toFixed(4),
                          lng: pos.coords.longitude.toFixed(4)
                        }));
                        showToast('GPS coordinates captured');
                      },
                      () => showToast('Unable to read GPS location', 'error')
                    );
                  }}
                >
                  Detect My GPS
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Latitude"
                  type="number"
                  step="any"
                  value={formData.lat}
                  onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                  placeholder="12.9352"
                />
                <Input
                  label="Longitude"
                  type="number"
                  step="any"
                  value={formData.lng}
                  onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                  placeholder="77.6245"
                />
              </div>
            </div>

            <Textarea
              label="Bio / About Your Work"
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            />

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving Profile...' : 'Save Professional Profile'}
            </Button>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default WorkerProfileManagement;
