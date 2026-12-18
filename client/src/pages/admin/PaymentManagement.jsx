import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Download } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { downloadInvoicePdf } from '../../utils/invoicePdf';

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments')
      .then((res) => setPayments(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Payment Management" subtitle="Audit all customer payments, platform commissions, and worker payouts">
      {loading ? (
        <Loader text="Loading transactions..." />
      ) : (
        <Table
          headers={['Invoice #', 'Booking', 'Customer', 'Worker', 'Total Paid', 'Platform Fee', 'Worker Payout', 'Gateway', 'Status', 'Action']}
          data={payments}
          emptyMessage="No transactions recorded."
          renderRow={(p) => (
            <tr key={p._id} className="hover:bg-slate-50">
              <td className="px-5 py-3.5 text-xs font-bold text-indigo-700">{p.invoiceNumber}</td>
              <td className="px-5 py-3.5 text-sm font-medium text-slate-900">{p.booking?.title}</td>
              <td className="px-5 py-3.5 text-xs text-slate-700">{p.customer?.name}</td>
              <td className="px-5 py-3.5 text-xs text-slate-700">{p.workerUser?.name}</td>
              <td className="px-5 py-3.5 text-sm font-bold text-slate-900">₹{p.finalAmount}</td>
              <td className="px-5 py-3.5 text-xs font-semibold text-purple-700">₹{p.platformFee}</td>
              <td className="px-5 py-3.5 text-xs font-semibold text-emerald-700">₹{p.workerPayout}</td>
              <td className="px-5 py-3.5 text-xs text-slate-600">{p.gateway}</td>
              <td className="px-5 py-3.5">
                <StatusBadge status={p.status} />
              </td>
              <td className="px-5 py-3.5 flex items-center gap-2">
                <Link to={`/admin/invoices/${p._id}`}>
                  <Button size="sm" variant="outline">
                    <FileText size={13} /> View
                  </Button>
                </Link>
                <Button size="sm" variant="primary" onClick={() => downloadInvoicePdf(p)}>
                  <Download size={13} /> PDF
                </Button>
              </td>
            </tr>
          )}
        />
      )}
    </DashboardLayout>
  );
};

export default PaymentManagement;
