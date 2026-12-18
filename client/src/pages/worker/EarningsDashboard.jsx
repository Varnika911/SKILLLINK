import React, { useEffect, useState } from 'react';
import { Wallet, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Table from '../../components/Table';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';

const EarningsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/workers/me/earnings')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Earnings Dashboard">
        <Loader text="Loading earnings..." />
      </DashboardLayout>
    );
  }

  const summary = data?.summary || {};
  const series = data?.monthlySeries || [];
  const payments = data?.payments || [];

  return (
    <DashboardLayout title="Earnings Dashboard" subtitle="Monitor payouts, completed jobs, and monthly income trends">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Earnings" value={`₹${summary.totalEarnings || 0}`} icon={Wallet} color="indigo" />
          <StatCard title="Pending Payouts" value={`₹${summary.pendingPayouts || 0}`} icon={Clock} color="amber" />
          <StatCard title="Paid Invoices" value={summary.completedPaymentsCount || 0} icon={IndianRupee} color="blue" />
          <StatCard title="Jobs Completed" value={summary.completedJobsCount || 0} icon={CheckCircle2} color="emerald" />
        </div>

        <Card title="Monthly Earnings Overview">
          {series.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="earnings" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-8 text-center">Earnings chart will populate once customer payments complete.</p>
          )}
        </Card>

        <Card title="Recent Payouts">
          <Table
            headers={['Invoice #', 'Booking', 'Customer', 'Method', 'Your Payout', 'Status', 'Date']}
            data={payments.slice(0, 10)}
            emptyMessage="No payments received yet."
            renderRow={(p) => (
              <tr key={p._id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 text-xs font-bold text-indigo-700">{p.invoiceNumber}</td>
                <td className="px-5 py-3.5 text-sm font-medium text-slate-900">{p.booking?.title}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{p.customer?.name}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{p.paymentMethod}</td>
                <td className="px-5 py-3.5 text-sm font-bold text-emerald-700">₹{p.workerPayout}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>
              </tr>
            )}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EarningsDashboard;
