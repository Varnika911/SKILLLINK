import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Layers, FileSpreadsheet, TrendingUp, IndianRupee } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Loader from '../../components/Loader';
import api from '../../services/api';

const ReportsAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/reports')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Reports & Analytics">
        <Loader text="Compiling reports..." />
      </DashboardLayout>
    );
  }

  const kpis = data?.kpis || {};

  return (
    <DashboardLayout title="Reports & Analytics" subtitle="Revenue performance, quotation conversion rates, and top workers">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Active Categories" value={kpis.categoriesCount || 0} icon={Layers} color="indigo" />
          <StatCard title="Total Quotations" value={kpis.totalQuotations || 0} icon={FileSpreadsheet} color="purple" />
          <StatCard title="Quote Conversion" value={`${kpis.quotationConversionRate || 0}%`} icon={TrendingUp} color="emerald" />
          <StatCard title="Avg Booking Value" value={`₹${kpis.averageBookingValue || 0}`} icon={IndianRupee} color="blue" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Transaction Volume & Platform Fee">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.revenueSeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="volume" name="Gross Volume (₹)" fill="#4338ca" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="platformFee" name="Platform Fee (₹)" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Category Demand Distribution">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.categoryDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Bookings" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card title="Top Performing Workers">
          <Table
            headers={['Worker', 'City', 'Completed Jobs', 'Average Rating', 'Total Earnings']}
            data={data?.topWorkers || []}
            renderRow={(w) => (
              <tr key={w._id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{w.user?.name}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{w.primaryCity}</td>
                <td className="px-5 py-3.5 text-sm">{w.completedJobsCount}</td>
                <td className="px-5 py-3.5 text-sm font-semibold">{Number(w.averageRating || 0).toFixed(1)} ★</td>
                <td className="px-5 py-3.5 text-sm font-bold text-emerald-700">₹{w.totalEarnings}</td>
              </tr>
            )}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ReportsAnalytics;
