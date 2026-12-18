import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Textarea from '../../components/Textarea';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ServiceCategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({ name: '', description: '', icon: 'Wrench', basePrice: '299', isActive: true });
  const { showToast } = useToast();

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories?includeInactive=true');
      setCategories(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openAdd = () => {
    setForm({ name: '', description: '', icon: 'Wrench', basePrice: '299', isActive: true });
    setModal({ open: true, editing: null });
  };

  const openEdit = (cat) => {
    setForm({
      name: cat.name,
      description: cat.description || '',
      icon: cat.icon || 'Wrench',
      basePrice: String(cat.basePrice || 299),
      isActive: cat.isActive
    });
    setModal({ open: true, editing: cat });
  };

  const handleSave = async () => {
    try {
      if (modal.editing) {
        await api.put(`/categories/${modal.editing._id}`, { ...form, basePrice: Number(form.basePrice) });
        showToast('Category updated');
      } else {
        await api.post('/categories', { ...form, basePrice: Number(form.basePrice) });
        showToast('Category added');
      }
      setModal({ open: false, editing: null });
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted');
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Service Category Management"
      subtitle="Add, edit, or remove service marketplace categories"
      action={
        <Button size="sm" onClick={openAdd}>
          <Plus size={15} /> Add Category
        </Button>
      }
    >
      {loading ? (
        <Loader text="Loading categories..." />
      ) : (
        <Table
          headers={['Category Name', 'Base Price', 'Description', 'Status', 'Actions']}
          data={categories}
          renderRow={(c) => (
            <tr key={c._id} className="hover:bg-slate-50">
              <td className="px-5 py-3.5 text-sm font-bold text-slate-900">{c.name}</td>
              <td className="px-5 py-3.5 text-sm font-semibold text-indigo-700">₹{c.basePrice}</td>
              <td className="px-5 py-3.5 text-xs text-slate-600 max-w-md truncate">{c.description}</td>
              <td className="px-5 py-3.5">
                <Badge variant={c.isActive ? 'success' : 'secondary'}>{c.isActive ? 'Active' : 'Inactive'}</Badge>
              </td>
              <td className="px-5 py-3.5 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(c)}>
                  <Edit3 size={13} /> Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(c._id)}>
                  <Trash2 size={13} />
                </Button>
              </td>
            </tr>
          )}
        />
      )}

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Edit Service Category' : 'Add Service Category'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModal({ open: false, editing: null })}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Category</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Base Price (₹)"
              type="number"
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
            />
            <Input label="Icon Name (Lucide)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          </div>
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active in Marketplace
          </label>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default ServiceCategoryManagement;
