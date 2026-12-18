import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Button from '../../components/Button';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const CreateServiceRequest = () => {
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    category: searchParams.get('category') || '',
    targetWorker: searchParams.get('worker') || '',
    title: '',
    description: '',
    address: user?.location?.address || '',
    city: user?.location?.city || '',
    state: user?.location?.state || '',
    pincode: user?.location?.pincode || '',
    landmark: '',
    lat: '',
    lng: '',
    preferredDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    preferredTime: '10:00 AM',
    budget: '',
    additionalRequirements: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || []));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        category: formData.category,
        targetWorker: formData.targetWorker || null,
        title: formData.title,
        description: formData.description,
        serviceLocation: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
          landmark: formData.landmark,
          ...(formData.lat !== '' && formData.lng !== ''
            ? { geo: { lat: Number(formData.lat), lng: Number(formData.lng) } }
            : {})
        },
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        budget: Number(formData.budget),
        additionalRequirements: formData.additionalRequirements
      });
      showToast('Service request submitted! Workers can now send quotations.');
      navigate(`/customer/bookings/${res.data.data._id}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit service request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Create Service Request"
      subtitle="Describe your job so verified professionals can send competitive quotations"
    >
      <div className="max-w-3xl">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Service Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Select category"
                options={categories.map((c) => ({ value: c._id, label: c.name }))}
                required
              />
              <Input
                label="Estimated Budget (₹)"
                type="number"
                min="100"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                placeholder="1500"
                required
              />
            </div>

            <Input
              label="Job Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Ceiling Fan Installation & Switchboard Repair"
              required
            />

            <Textarea
              label="Job Description"
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the issue, number of points/units, and any specific details..."
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Service Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="House/Flat No, Street"
                required
              />
              <Input
                label="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Bengaluru"
                required
              />
              <Input
                label="State"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                placeholder="Karnataka"
              />
              <Input
                label="Pincode / Landmark"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                placeholder="560038"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#F4F3F1] dark:bg-[#26221E] border border-[#E6E2DC] dark:border-[#36302A]">
              <span className="text-xs text-[#5C5750] dark:text-[#C5BEB5]">
                {formData.lat && formData.lng
                  ? `GPS Attached: ${formData.lat}, ${formData.lng}`
                  : 'Optional: Attach live GPS so nearby workers see exact distance.'}
              </span>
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
                      showToast('Live GPS coordinates attached');
                    },
                    () => showToast('Unable to access GPS location', 'error')
                  );
                }}
              >
                Use Current GPS
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Preferred Date"
                type="date"
                value={formData.preferredDate}
                onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                required
              />
              <Select
                label="Preferred Time Slot"
                value={formData.preferredTime}
                onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                options={[
                  { value: '09:00 AM', label: '09:00 AM - 11:00 AM' },
                  { value: '11:00 AM', label: '11:00 AM - 01:00 PM' },
                  { value: '02:00 PM', label: '02:00 PM - 04:00 PM' },
                  { value: '04:00 PM', label: '04:00 PM - 06:00 PM' },
                  { value: '06:00 PM', label: '06:00 PM - 08:00 PM' }
                ]}
                required
              />
            </div>

            <Textarea
              label="Additional Requirements (Optional)"
              rows={2}
              value={formData.additionalRequirements}
              onChange={(e) => setFormData({ ...formData, additionalRequirements: e.target.value })}
              placeholder="e.g. Bring ladder, wear shoe covers, call on arrival"
            />

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting Request...' : 'Submit Service Request'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CreateServiceRequest;
