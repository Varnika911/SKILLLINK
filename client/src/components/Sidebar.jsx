import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  PlusCircle,
  CalendarCheck,
  CreditCard,
  Bell,
  MessageSquare,
  Star,
  AlertTriangle,
  User,
  Briefcase,
  FileCheck2,
  ShieldCheck,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Wallet,
  Settings,
  Users,
  Layers,
  Tag,
  BarChart3,
  Wrench
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MENU_BY_ROLE = {
  customer: [
    { name: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
    { name: 'Browse Services', path: '/services', icon: Layers },
    { name: 'Search Workers', path: '/workers', icon: Search },
    { name: 'New Service Request', path: '/customer/request', icon: PlusCircle },
    { name: 'My Bookings', path: '/customer/bookings', icon: CalendarCheck },
    { name: 'Payment History', path: '/customer/payments', icon: CreditCard },
    { name: 'Messages', path: '/customer/messages', icon: MessageSquare },
    { name: 'Notifications', path: '/customer/notifications', icon: Bell },
    { name: 'Ratings & Reviews', path: '/customer/reviews', icon: Star },
    { name: 'Raise Dispute', path: '/customer/disputes', icon: AlertTriangle },
    { name: 'My Profile', path: '/customer/profile', icon: User }
  ],
  worker: [
    { name: 'Dashboard', path: '/worker/dashboard', icon: LayoutDashboard },
    { name: 'Available Jobs', path: '/worker/jobs', icon: Briefcase },
    { name: 'Manage Quotations', path: '/worker/quotations', icon: FileSpreadsheet },
    { name: 'Customer Bookings', path: '/worker/bookings', icon: CalendarCheck },
    { name: 'Active Jobs', path: '/worker/active-jobs', icon: Clock },
    { name: 'Completed Jobs', path: '/worker/completed-jobs', icon: CheckCircle2 },
    { name: 'Earnings Dashboard', path: '/worker/earnings', icon: Wallet },
    { name: 'Payment History', path: '/worker/payments', icon: CreditCard },
    { name: 'Messages', path: '/worker/messages', icon: MessageSquare },
    { name: 'Notifications', path: '/worker/notifications', icon: Bell },
    { name: 'Customer Reviews', path: '/worker/reviews', icon: Star },
    { name: 'Disputes', path: '/worker/disputes', icon: AlertTriangle },
    { name: 'Upload Documents', path: '/worker/documents', icon: FileCheck2 },
    { name: 'Verification Status', path: '/worker/verification-status', icon: ShieldCheck },
    { name: 'Profile Management', path: '/worker/profile', icon: User },
    { name: 'Worker Settings', path: '/worker/settings', icon: Settings }
  ],
  admin: [
    { name: 'Admin Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Manage Customers', path: '/admin/customers', icon: Users },
    { name: 'Manage Workers', path: '/admin/workers', icon: Wrench },
    { name: 'Worker Verification', path: '/admin/verification', icon: ShieldCheck },
    { name: 'Service Categories', path: '/admin/categories', icon: Layers },
    { name: 'Booking Management', path: '/admin/bookings', icon: CalendarCheck },
    { name: 'Job Monitoring', path: '/admin/jobs', icon: Clock },
    { name: 'Dispute Management', path: '/admin/disputes', icon: AlertTriangle },
    { name: 'Promotional Offers', path: '/admin/promotions', icon: Tag },
    { name: 'Payment Management', path: '/admin/payments', icon: CreditCard },
    { name: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
    { name: 'Admin Profile', path: '/admin/profile', icon: User }
  ]
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const links = MENU_BY_ROLE[user?.role] || [];

  return (
    <aside
      className={`print:hidden fixed lg:sticky top-[61px] left-0 h-[calc(100vh-61px)] w-64 bg-white dark:bg-[#1E1B18] border-r border-[#EAE6E1] dark:border-[#2F2A25] transition-transform duration-300 z-30 lg:translate-x-0 overflow-y-auto ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-4 flex flex-col justify-between min-h-full">
        <div>
          <div className="px-3 py-2.5 mb-3 rounded-lg bg-[#F4F3F1] dark:bg-[#26221E] border border-[#E6E2DC] dark:border-[#36302A]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A46]">
              {user?.role} Portal
            </p>
            <p className="text-sm font-bold text-[#1A1A1A] dark:text-[#F5F2EE] truncate">{user?.name}</p>
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-[#A66A46] text-white shadow-sm'
                        : 'text-[#4B5563] dark:text-[#C5BEB5] hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] hover:text-[#A66A46]'
                    }`
                  }
                >
                  <Icon size={17} />
                  <span>{link.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
