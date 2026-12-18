import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AdminLogin = () => {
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
    const res = await login(formData.email, formData.password, 'admin');
    setSubmitting(false);
    if (res.success) {
      showToast('Authenticated as SkillLink Administrator');
      navigate('/admin/dashboard');
    } else {
      setError(res.message);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#A66A46] text-white flex items-center justify-center mx-auto mb-3">
            <Shield size={24} />
          </div>
          <h1 className="text-3xl font-extrabold text-[#1A1A1A] dark:text-[#F5F2EE]">Administrator Login</h1>
          <p className="text-sm text-[#737373] dark:text-[#A39B91] mt-1">Restricted platform governance &amp; moderation portal</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}
            <Input
              label="Admin Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="admin@skilllink.com"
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
              {submitting ? 'Authenticating...' : 'Sign In to Admin Panel'}
            </Button>

            <button
              type="button"
              onClick={() => setFormData({ email: 'admin@skilllink.com', password: 'Admin@123' })}
              className="w-full text-xs text-[#A66A46] hover:underline pt-1 font-medium"
            >
              Fill Demo Admin Credentials
            </button>
          </form>
        </Card>

        <p className="text-center text-xs text-[#737373] dark:text-[#A39B91] mt-5">
          Switch portal:{' '}
          <Link to="/customer/login" className="text-[#A66A46] font-semibold hover:underline">
            Customer Login
          </Link>
          {' · '}
          <Link to="/worker/login" className="text-[#F47C20] font-semibold hover:underline">
            Worker Login
          </Link>
        </p>
      </div>
    </PublicLayout>
  );
};

export default AdminLogin;
