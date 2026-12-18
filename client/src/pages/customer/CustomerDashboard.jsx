import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, CheckCircle2, ClipboardList, PlusCircle, Bell } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import WorkerCard from '../../components/WorkerCard';
import Loader from '../../components/Loader';
import api from '../../services/api';

const CustomerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/bookings/customer-dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Customer Dashboard">
        <Loader text="Loading your dashboard..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};

  return (
    <DashboardLayout
      title="Customer Dashboard"
      subtitle="Overview of your service requests, active bookings, and recommended professionals"
      action={
        <Link to="/customer/request">
          <Button>
            <PlusCircle size={17} /> New Service Request
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Bookings" value={stats.totalBookings || 0} icon={ClipboardList} color="indigo" />
          <StatCard title="Pending / Quotes" value={stats.pendingBookings || 0} icon={Clock} color="amber" />
          <StatCard title="Active Bookings" value={stats.activeBookings || 0} icon={CalendarCheck} color="blue" />
          <StatCard title="Completed" value={stats.completedBookings || 0} icon={CheckCircle2} color="emerald" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card
              title="Recent Bookings"
              action={
                <Link to="/customer/bookings" className="text-xs font-bold text-indigo-700 hover:underline">
                  View All
                </Link>
              }
            >
              {data?.recentBookings?.length ? (
                <div className="divide-y divide-slate-100">
                  {data.recentBookings.map((b) => (
                    <div key={b._id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <Link to={`/customer/bookings/${b._id}`} className="font-bold text-sm text-slate-900 hover:text-indigo-700">
                          {b.title}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {b.bookingNumber} · {b.category?.name} · Budget ₹{b.agreedPrice || b.budget}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={b.status} />
                        {['Pending', 'Quotation Received'].includes(b.status) && (
                          <Link to={`/customer/bookings/${b._id}/quotations`}>
                            <Button size="sm" variant="outline">
                              Quotations
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No bookings yet. Create your first service request!</p>
              )}
            </Card>
          </div>

          <Card
            title="Recent Notifications"
            action={
              <Link to="/customer/notifications" className="text-xs font-bold text-indigo-700 hover:underline">
                View All
              </Link>
            }
          >
            {data?.recentNotifications?.length ? (
              <div className="space-y-3">
                {data.recentNotifications.map((n) => (
                  <div key={n._id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2">
                      <Bell size={14} className="text-indigo-600 shrink-0" />
                      <p className="text-xs font-bold text-slate-900">{n.title}</p>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No recent notifications.</p>
            )}
          </Card>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Recommended Verified Workers</h2>
            <Link to="/workers" className="text-xs font-bold text-indigo-700 hover:underline">
              Browse All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(data?.recommendedWorkers || []).map((w) => (
              <WorkerCard key={w._id} worker={w} />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CustomerDashboard;
