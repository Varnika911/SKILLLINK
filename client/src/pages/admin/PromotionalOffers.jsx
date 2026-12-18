import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const PromotionalOffers = () => {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    title: '',
    discountType: 'percentage',
    discountValue: '15',
    maxDiscount: '300',
    minOrderAmount: '500',
    validUntil: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    usageLimit: '100'
  });
  const { showToast } = useToast();

  const loadPromos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/promotions');
      setPromos(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPromos();
  }, [loadPromos]);

  const handleCreate = async () => {
    try {
      await api.post('/promotions', {
        ...form,
        discountValue: Number(form.discountValue),
        maxDiscount: Number(form.maxDiscount),
        minOrderAmount: Number(form.minOrderAmount),
        usageLimit: Number(form.usageLimit)
      });
      showToast('Promotional offer created');
      setModalOpen(false);
      loadPromos();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create promo', 'error');
    }
  };

  const toggleActive = async (p) => {
    await api.put(`/promotions/${p._id}`, { isActive: !p.isActive });
    loadPromos();
  };

  const handleDelete = async (id) => {
    await api.delete(`/promotions/${id}`);
    showToast('Promotion removed');
    loadPromos();
  };

  return (
    <DashboardLayout
      title="Promotional Offers"
      subtitle="Create and manage marketplace discount promo codes"
      action={
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Create Promo Code
        </Button>
      }
    >
      {loading ? (
        <Loader text="Loading promotions..." />
      ) : (
        <Table
          headers={['Code', 'Title', 'Discount', 'Min Order', 'Usage', 'Valid Until', 'Status', 'Actions']}
          data={promos}
          emptyMessage="No promotional offers created."
          renderRow={(p) => (
            <tr key={p._id} className="hover:bg-slate-50">
              <td className="px-5 py-3.5 text-sm font-extrabold text-indigo-700">{p.code}</td>
              <td className="px-5 py-3.5 text-sm text-slate-900">{p.title}</td>
              <td className="px-5 py-3.5 text-sm font-semibold">
                {p.discountType === 'percentage' ? `${p.discountValue}% (max ₹${p.maxDiscount})` : `₹${p.discountValue} flat`}
              </td>
              <td className="px-5 py-3.5 text-xs">₹{p.minOrderAmount}</td>
              <td className="px-5 py-3.5 text-xs">
                {p.usedCount} / {p.usageLimit}
              </td>
              <td className="px-5 py-3.5 text-xs text-slate-500">{new Date(p.validUntil).toLocaleDateString()}</td>
              <td className="px-5 py-3.5">
                <Badge variant={p.isActive ? 'success' : 'secondary'}>{p.isActive ? 'Active' : 'Paused'}</Badge>
              </td>
              <td className="px-5 py-3.5 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => toggleActive(p)}>
                  {p.isActive ? 'Pause' : 'Activate'}
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(p._id)}>
                  <Trash2 size={13} />
                </Button>
              </td>
            </tr>
          )}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Promotional Offer"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create Offer</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input label="Promo Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="FESTIVE25" required />
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Festive 25% Discount" required />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Discount Type"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              placeholder=""
              options={[
                { value: 'percentage', label: 'Percentage (%)' },
                { value: 'flat', label: 'Flat (₹)' }
              ]}
            />
            <Input label="Discount Value" type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Max Discount (₹)" type="number" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} />
            <Input label="Min Order (₹)" type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} />
            <Input label="Usage Limit" type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
          </div>
          <Input label="Valid Until" type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default PromotionalOffers;
