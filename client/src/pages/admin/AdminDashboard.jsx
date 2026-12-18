import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Wrench,
  ShieldCheck,
  Clock,
  CalendarCheck,
  CheckCircle2,
  IndianRupee,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';

const COLORS = ['#A66A46', '#F47C20', '#F5B400', '#10b981', '#6B442E', '#ef4444'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard">
        <Loader text="Loading platform metrics..." />
      </DashboardLayout>
    );
  }

  const s = data?.stats || {};
  const charts = data?.charts || {};

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Real-time SkillLink marketplace metrics, verification queue, and analytics"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users" value={s.totalUsers || 0} subtitle={`${s.totalCustomers || 0} customers`} icon={Users} color="indigo" />
          <StatCard
            title="Total Workers"
            value={s.totalWorkers || 0}
            subtitle={`${s.verifiedWorkers || 0} verified · ${s.unverifiedWorkers || 0} unverified`}
            icon={Wrench}
            color="purple"
          />
          <StatCard title="Pending Verifications" value={s.pendingVerifications || 0} icon={Clock} color="amber" />
          <StatCard title="Total Bookings" value={s.totalBookings || 0} icon={CalendarCheck} color="blue" />
          <StatCard title="Active Jobs" value={s.activeJobs || 0} icon={ShieldCheck} color="indigo" />
          <StatCard title="Completed Jobs" value={s.completedJobs || 0} icon={CheckCircle2} color="emerald" />
          <StatCard
            title="Platform Transactions"
            value={`₹${s.totalTransactionVolume || 0}`}
            subtitle={`${s.totalTransactions || 0} completed payments`}
            icon={IndianRupee}
            color="purple"
          />
          <StatCard title="Open Disputes" value={s.openDisputes || 0} icon={AlertTriangle} color="red" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="User Statistics">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={charts.userStats || []} dataKey="count" nameKey="name" outerRadius={80} label>
                    {(charts.userStats || []).map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Booking Statistics">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.bookingStats || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#A66A46" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Bookings by Service Category">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.categoryStats || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={95} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#F47C20" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card
          title="Recent Platform Activities"
          action={
            <Link to="/admin/verification" className="text-xs font-bold text-indigo-700 hover:underline">
              Review Verifications →
            </Link>
          }
        >
          <div className="divide-y divide-slate-100">
            {(data?.recentActivities || []).map((act) => (
              <div key={`${act.type}-${act.id}`} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">{act.title}</p>
                  <p className="text-xs text-slate-500">
                    {act.type} · {act.subtitle} · {new Date(act.time).toLocaleString()}
                  </p>
                </div>
                <StatusBadge status={act.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
