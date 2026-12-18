import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import { useAuth } from '../context/AuthContext';

const NotificationBell = () => {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const allPath =
    user?.role === 'worker'
      ? '/worker/notifications'
      : user?.role === 'admin'
      ? '/admin/dashboard'
      : '/customer/notifications';

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-lg text-[#5C5750] dark:text-[#C5BEB5] hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] hover:text-[#A66A46] transition-colors"
        aria-label="Notifications"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F47C20] text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#1E1B18] rounded-xl shadow-xl border border-[#E6E2DC] dark:border-[#2F2A25] z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#EFECE7] dark:border-[#2F2A25] bg-[#F4F3F1] dark:bg-[#181512]">
            <span className="text-sm font-bold text-[#1A1A1A] dark:text-[#F5F2EE]">Notifications ({unreadCount})</span>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs font-semibold text-[#A66A46] hover:underline inline-flex items-center gap-1"
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#EFECE7] dark:divide-[#2A2520]">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#737373] dark:text-[#A39B91]">No notifications yet</p>
            ) : (
              notifications.slice(0, 6).map((n) => (
                <button
                  key={n._id}
                  onClick={async () => {
                    if (!n.isRead) await markRead(n._id);
                    setOpen(false);
                    if (n.link) navigate(n.link);
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-[#F9F8F6] dark:hover:bg-[#26221E] transition-colors ${
                    !n.isRead ? 'bg-[#FBF5F1] dark:bg-[#281F19]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-[#1A1A1A] dark:text-[#F5F2EE]">{n.title}</p>
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#A66A46] mt-1 shrink-0" />}
                  </div>
                  <p className="text-xs text-[#5C5750] dark:text-[#A39B91] mt-0.5 line-clamp-2">{n.message}</p>
                </button>
              ))
            )}
          </div>
          <div className="p-2.5 border-t border-[#EFECE7] dark:border-[#2F2A25] bg-[#F4F3F1] dark:bg-[#181512] text-center">
            <button
              onClick={() => {
                setOpen(false);
                navigate(allPath);
              }}
              className="text-xs font-semibold text-[#A66A46] hover:underline"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
