import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const WorkerLogin = () => {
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
    const res = await login(formData.email, formData.password, 'worker');
    setSubmitting(false);
    if (res.success) {
      showToast('Welcome to SkillLink Pro!');
      navigate('/worker/dashboard');
    } else {
      setError(res.message);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="text-center mb-6">
          <span className="px-3 py-1 rounded-full bg-[#FBF5F1] dark:bg-[#2C211B] text-[#F47C20] text-xs font-bold border border-[#EBD8CC] dark:border-[#493428]">
            Worker Pro Portal
          </span>
          <h1 className="text-3xl font-extrabold text-[#1A1A1A] dark:text-[#F5F2EE] mt-3">Worker Sign In</h1>
          <p className="text-sm text-[#737373] dark:text-[#A39B91] mt-1">Browse jobs, send quotations, and track earnings</p>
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
              placeholder="worker@skilllink.com"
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
            <Button type="submit" variant="secondary" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In as Worker'}
            </Button>

            <button
              type="button"
              onClick={() => setFormData({ email: 'worker@skilllink.com', password: 'Worker@123' })}
              className="w-full text-xs text-purple-700 hover:underline pt-1 font-medium"
            >
              Fill Demo Worker Credentials
            </button>
          </form>
        </Card>

        <p className="text-center text-sm text-slate-600 mt-5">
          Want to offer your skills on SkillLink?{' '}
          <Link to="/worker/register" className="font-bold text-[#A66A46] hover:underline">
            Register as a Worker
          </Link>
        </p>
        <p className="text-center text-xs text-slate-500 mt-2">
          <Link to="/customer/login" className="text-[#A66A46] font-semibold hover:underline">
            Customer Login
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

export default WorkerLogin;
