
import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LogOut,
  Menu,
  Wrench,
  Sun,
  Moon,
  Search,
  Shield
} from 'lucide-react';

import Button from './Button';
import NotificationBell from './NotificationBell';
import { resolveFileUrl } from '../services/api';

const ROLE_DASHBOARD = {
  customer: '/customer/dashboard',
  worker: '/worker/dashboard',
  admin: '/admin/dashboard'
};

const ROLE_PROFILE = {
  customer: '/customer/profile',
  worker: '/worker/profile',
  admin: '/admin/profile'
};

// Navigation styling without rectangular focus borders
const navLinkClass = ({ isActive }) =>
  `inline-flex items-center py-2 transition-colors duration-200
   border-0 outline-none ring-0
   focus:outline-none focus-visible:outline-none
   focus-visible:ring-0
   ${isActive
    ? 'text-[#A66A46] font-semibold'
    : 'text-[#4B5563] dark:text-[#C5BEB5] hover:text-[#A66A46]'
  }`;

const Navbar = ({ onToggleSidebar, showSidebarToggle = false }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="print:hidden bg-white/95 dark:bg-[#1E1B18]/95 backdrop-blur-md border-b border-[#EAE6E1] dark:border-[#2F2A25] sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between transition-colors">

      {/* Logo and Navigation */}
      <div className="flex items-center gap-6">

        <div className="flex items-center gap-3">

          {showSidebarToggle && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label="Toggle Menu"
              className="lg:hidden text-[#4B5563] dark:text-[#D6CFC6] hover:text-[#A66A46] p-1.5 rounded-lg hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] transition-colors"
            >
              <Menu size={22} />
            </button>
          )}

          {/* SkillLink Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group border-0 outline-none ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0"
          >
            <div className="w-8 h-8 rounded-full bg-[#F47C20] flex items-center justify-center text-white shadow-sm">
              <Wrench size={16} />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-[#1A1A1A] dark:text-[#F5F2EE]">
              Skill<span className="text-[#A66A46]">Link</span>
            </span>
          </Link>

        </div>

        {/* Main Navigation */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">

          <NavLink
            to="/workers"
            className={navLinkClass}
          >
            Find Workers
          </NavLink>

          <NavLink
            to="/services"
            className={navLinkClass}
          >
            Find Services
          </NavLink>

          {user && (
            <NavLink
              to={ROLE_DASHBOARD[user.role] || '/'}
              className={navLinkClass}
            >
              Dashboard
            </NavLink>
          )}

        </div>
      </div>

      {/* Right Navigation */}
      <div className="flex items-center gap-2.5">

        {/* Search */}
        <Link
          to="/workers"
          title="Search Workers & Services"
          aria-label="Search Workers and Services"
          className="hidden sm:inline-flex p-2 rounded-lg text-[#5C5750] dark:text-[#C5BEB5] hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] hover:text-[#A66A46] transition-colors outline-none focus:outline-none focus-visible:ring-0"
        >
          <Search size={18} />
        </Link>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg text-[#5C5750] dark:text-[#C5BEB5] hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] hover:text-[#A66A46] transition-colors"
          aria-label="Toggle Dark Mode"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            <Sun size={18} className="text-[#F5B400]" />
          ) : (
            <Moon size={18} />
          )}
        </button>

        {/* Logged In User */}
        {user ? (
          <>
            <NotificationBell />

            <Link
              to={ROLE_PROFILE[user.role] || '/'}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] transition-colors outline-none focus:outline-none focus-visible:ring-0"
            >
              {user.avatar ? (
                <img
                  src={resolveFileUrl(user.avatar)}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover border border-[#DFDBD4] dark:border-[#3A342E]"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-[#FBF5F1] dark:bg-[#2C211B] text-[#A66A46] font-bold text-xs flex items-center justify-center border border-[#EBD8CC] dark:border-[#493428]">
                  {(user.name || 'U')[0].toUpperCase()}
                </div>
              )}

              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-[#1A1A1A] dark:text-[#F5F2EE] leading-tight">
                  {user.name}
                </p>

                <p className="text-[10px] font-semibold uppercase text-[#A66A46]">
                  {user.role}
                </p>
              </div>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </>
        ) : (

          /* Guest Navigation */
          <div className="flex items-center gap-2">

            <Link to="/customer/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>

            <Link
              to="/worker/login"
              className="hidden sm:inline-block"
            >
              <Button variant="outline" size="sm">
                Worker Pro
              </Button>
            </Link>

            <Link
              to="/admin/login"
              className="hidden md:inline-block"
            >
              <Button variant="outline" size="sm">
                <Shield size={13} className="text-[#A66A46]" />
                Admin
              </Button>
            </Link>

            <Link to="/customer/register">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>

          </div>
        )}

      </div>
    </nav>
  );
};

export default Navbar;
