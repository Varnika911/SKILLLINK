import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, XCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';

const VerificationStatus = () => {
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/workers/me/profile')
      .then((res) => setWorker(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Verification Status">
        <Loader text="Checking verification..." />
      </DashboardLayout>
    );
  }

  const status = worker?.verificationStatus || 'Pending';

  return (
    <DashboardLayout
      title="Verification Status"
      subtitle="Track your SkillLink Verified Provider approval progress"
      action={
        <Link to="/worker/documents">
          <Button size="sm">Manage Documents</Button>
        </Link>
      }
    >
      <div className="max-w-2xl space-y-6">
        <Card>
          <div className="flex items-start gap-4">
            <div
              className={`p-3.5 rounded-2xl ${
                status === 'Approved'
                  ? 'bg-emerald-50 text-emerald-600'
                  : status === 'Rejected'
                  ? 'bg-red-50 text-red-600'
                  : 'bg-amber-50 text-amber-600'
              }`}
            >
              {status === 'Approved' ? <ShieldCheck size={28} /> : status === 'Rejected' ? <XCircle size={28} /> : <Clock size={28} />}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-extrabold text-slate-900">Profile Verification</h2>
                <StatusBadge status={status} />
              </div>
              <p className="text-sm text-slate-600 mt-2">
                {status === 'Approved'
                  ? 'Your profile is approved and visible as a Verified Professional across SkillLink search.'
                  : status === 'Rejected'
                  ? 'Your verification request was returned. Please review the notes below and upload updated documents.'
                  : 'Your documents are queued for administrator review. Once approved, your Verified badge goes live.'}
              </p>
              {worker?.verificationNotes && (
                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong>Reviewer Notes:</strong> {worker.verificationNotes}
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default VerificationStatus;
