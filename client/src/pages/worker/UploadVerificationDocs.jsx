import React, { useEffect, useState, useCallback } from 'react';
import { UploadCloud, Trash2, FileText } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api, { resolveFileUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const DOC_TYPES = ['Government ID', 'Trade Certificate', 'License', 'Insurance', 'Portfolio', 'Other'];

const UploadVerificationDocs = () => {
  const [worker, setWorker] = useState(null);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('Government ID');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/workers/me/profile');
      setWorker(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return showToast('Please choose a file to upload', 'error');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title || file.name);
      fd.append('docType', docType);
      fd.append('document', file);
      await api.post('/workers/me/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('Document uploaded and sent for verification!');
      setTitle('');
      setFile(null);
      loadProfile();
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId) => {
    try {
      await api.delete(`/workers/me/documents/${docId}`);
      showToast('Document removed');
      loadProfile();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Upload Verification Documents">
        <Loader text="Loading documents..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Upload Verification Documents"
      subtitle="Submit Government ID, trade certificates, or licenses for admin approval"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Upload New Document">
          <form onSubmit={handleUpload} className="space-y-4">
            <Input
              label="Document Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Aadhaar / National ID / Wireman License"
              required
            />
            <Select
              label="Document Type"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              options={DOC_TYPES.map((t) => ({ value: t, label: t }))}
              required
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                File (PNG, JPG, WEBP, or PDF up to 5MB)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-slate-600 border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50"
                required
              />
            </div>
            <Button type="submit" disabled={uploading}>
              <UploadCloud size={16} /> {uploading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </form>
        </Card>

        <Card title={`Uploaded Documents (${worker?.documents?.length || 0})`}>
          {!worker?.documents?.length ? (
            <p className="text-sm text-slate-500">No documents uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {worker.documents.map((doc) => (
                <div key={doc._id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">{doc.title}</p>
                      <p className="text-xs text-slate-500">
                        {doc.docType} ·{' '}
                        <a
                          href={resolveFileUrl(doc.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-700 hover:underline"
                        >
                          View File
                        </a>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={doc.status} />
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default UploadVerificationDocs;
