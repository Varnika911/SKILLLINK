import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CustomerLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(formData.email, formData.password, 'customer');
    setSubmitting(false);
    if (res.success) {
      showToast('Welcome back to SkillLink!');
      navigate('/customer/dashboard');
    } else {
      setError(res.message);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="text-center mb-6">
          <span className="px-3 py-1 rounded-full bg-[#FBF5F1] dark:bg-[#2C211B] text-[#A66A46] text-xs font-bold border border-[#EBD8CC] dark:border-[#493428]">
            Customer Portal
          </span>
          <h1 className="text-3xl font-extrabold text-[#1A1A1A] dark:text-[#F5F2EE] mt-3">Customer Sign In</h1>
          <p className="text-sm text-[#737373] dark:text-[#A39B91] mt-1">Manage bookings, quotations, and payments</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}
            <Input
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="customer@skilllink.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              required
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In as Customer'}
            </Button>

            <button
              type="button"
              onClick={() => setFormData({ email: 'customer@skilllink.com', password: 'Customer@123' })}
              className="w-full text-xs text-indigo-700 hover:underline pt-1 font-medium"
            >
              Fill Demo Customer Credentials
            </button>
          </form>
        </Card>

        <p className="text-center text-sm text-slate-600 mt-5">
          New to SkillLink?{' '}
          <Link to="/customer/register" className="font-bold text-indigo-700 hover:underline">
            Create Customer Account
          </Link>
        </p>
        <p className="text-center text-xs text-slate-500 mt-2">
          Are you a service provider?{' '}
          <Link to="/worker/login" className="text-purple-600 font-semibold hover:underline">
            Worker Login
          </Link>
          {' · '}
          <Link to="/admin/login" className="text-slate-600 font-semibold hover:underline">
            Admin Login
          </Link>
        </p>
      </div>
    </PublicLayout>
  );
};

export default CustomerLogin;
