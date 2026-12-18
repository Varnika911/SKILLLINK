import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const WorkerRegister = () => {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    primaryCity: '',
    headline: '',
    skills: '',
    experienceYears: '2',
    hourlyRate: '400',
    bio: '',
    categories: [],
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { registerWorker } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || []));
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
    setError('');
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    if (formData.categories.length === 0) {
      return setError('Please select at least one service category');
    }
    setSubmitting(true);
    const res = await registerWorker(formData);
    setSubmitting(false);
    if (res.success) {
      showToast('Worker account created! Upload your verification documents to get approved.');
      navigate('/worker/dashboard');
    } else {
      setError(res.message);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-6">
          <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold">Worker Pro Registration</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-3">Become a Verified SkillLink Pro</h1>
          <p className="text-sm text-slate-500 mt-1">Create your professional profile and start bidding on local jobs</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Rajesh Kumar"
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="pro@example.com"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 9811111101"
                required
              />
              <Input
                label="Primary City"
                value={formData.primaryCity}
                onChange={(e) => setFormData({ ...formData, primaryCity: e.target.value })}
                placeholder="Bengaluru"
                required
              />
            </div>

            <Input
              label="Professional Headline"
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              placeholder="Licensed Electrician & Smart Home Technician"
              required
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                Service Categories <span className="text-red-500">*</span>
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Skills (comma-separated)"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                placeholder="Wiring, MCB, Inverter"
                className="sm:col-span-1"
              />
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
            </div>

            <Textarea
              label="Bio / Summary"
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Describe your trade certifications, specialties, and work ethic..."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Min 6 characters"
                required
              />
              <Input
                label="Confirm Password"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                required
              />
            </div>

            <Button type="submit" variant="secondary" className="w-full" disabled={submitting}>
              {submitting ? 'Creating Worker Profile...' : 'Register as Skilled Worker'}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-slate-600 mt-5">
          Already registered?{' '}
          <Link to="/worker/login" className="font-bold text-purple-700 hover:underline">
            Worker Sign In
          </Link>
        </p>
      </div>
    </PublicLayout>
  );
};

export default WorkerRegister;
