import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, MessageSquare, Check, CheckCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const MessagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeBookingId = searchParams.get('bookingId') || '';
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();
  const bottomRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get('/messages/conversations');
      const list = res.data.data || [];
      setConversations(list);
      if (!activeBookingId && list.length > 0) {
        setSearchParams({ bookingId: list[0].bookingId });
      }
    } finally {
      setLoading(false);
    }
  }, [activeBookingId, setSearchParams]);

  const loadMessages = useCallback(async () => {
    if (!activeBookingId) return;
    try {
      const res = await api.get(`/messages/${activeBookingId}`);
      setMessages(res.data.data.messages || []);
      setActiveConv(res.data.data);
    } catch {
      // silent
    }
  }, [activeBookingId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    loadMessages();
    if (!activeBookingId) return;
    const t = setInterval(loadMessages, 8000);
    return () => clearInterval(t);
  }, [activeBookingId, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeBookingId) return;
    setSending(true);
    try {
      const res = await api.post(`/messages/${activeBookingId}`, { content: text.trim() });
      setMessages((prev) => [...prev, res.data.data]);
      setText('');
      loadConversations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout title="Messages" subtitle="Direct encrypted conversation with your assigned booking partner">
      {loading ? (
        <Loader text="Loading conversations..." />
      ) : conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No active conversations"
          description="Conversations open automatically once a worker is assigned to a booking."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
          {/* Conversation list */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 overflow-y-auto max-h-[540px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-sm text-slate-800">
              Booking Threads ({conversations.length})
            </div>
            <div className="divide-y divide-slate-100">
              {conversations.map((c) => {
                const isActive = c.bookingId === activeBookingId;
                return (
                  <button
                    key={c.bookingId}
                    onClick={() => setSearchParams({ bookingId: c.bookingId })}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                      isActive ? 'bg-indigo-50/70 border-l-4 border-indigo-700' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-slate-900 truncate">{c.participant?.name}</p>
                      {c.unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-700 text-white text-[10px] font-bold">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-indigo-700 truncate mt-0.5">{c.title}</p>
                    <p className="text-xs text-slate-500 truncate mt-1">
                      {c.lastMessage ? c.lastMessage.content : 'No messages yet'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Pane */}
          <div className="md:col-span-8 flex flex-col h-[540px]">
            {activeConv ? (
              <>
                <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-slate-900">{activeConv.participant?.name}</p>
                    <p className="text-xs text-slate-500">
                      {activeConv.booking?.bookingNumber} · {activeConv.booking?.title}
                    </p>
                  </div>
                  <StatusBadge status={activeConv.booking?.status} />
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/40">
                  {messages.length === 0 ? (
                    <p className="text-center text-sm text-slate-400 py-10">Start the conversation below.</p>
                  ) : (
                    messages.map((m) => {
                      const mine = m.sender?._id === user?._id || m.sender === user?._id;
                      return (
                        <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                              mine
                                ? 'bg-indigo-700 text-white rounded-br-none'
                                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                            }`}
                          >
                            <p>{m.content}</p>
                            <div
                              className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                                mine ? 'text-indigo-200' : 'text-slate-400'
                              }`}
                            >
                              <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {mine && (m.isRead ? <CheckCheck size={12} /> : <Check size={12} />)}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-white flex gap-2">
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <Button type="submit" disabled={sending || !text.trim()}>
                    <Send size={16} /> Send
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
                Select a conversation to view messages
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MessagesPage;
