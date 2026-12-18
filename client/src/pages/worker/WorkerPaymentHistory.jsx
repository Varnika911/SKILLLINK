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

const WorkerPaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments')
      .then((res) => setPayments(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Payment History" subtitle="Complete record of customer payments and worker payouts">
      {loading ? (
        <Loader text="Loading payment records..." />
      ) : (
        <Table
          headers={['Invoice #', 'Booking', 'Customer', 'Billed', 'Platform Fee', 'Net Payout', 'Method', 'Status', 'Date', 'Action']}
          data={payments}
          emptyMessage="No payment records yet."
          renderRow={(p) => (
            <tr key={p._id} className="hover:bg-slate-50">
              <td className="px-5 py-3.5 text-xs font-bold text-indigo-700">{p.invoiceNumber}</td>
              <td className="px-5 py-3.5 text-sm font-medium text-slate-900">{p.booking?.title}</td>
              <td className="px-5 py-3.5 text-sm text-slate-600">{p.customer?.name}</td>
              <td className="px-5 py-3.5 text-sm">₹{p.finalAmount}</td>
              <td className="px-5 py-3.5 text-xs text-slate-500">₹{p.platformFee}</td>
              <td className="px-5 py-3.5 text-sm font-bold text-emerald-700">₹{p.workerPayout}</td>
              <td className="px-5 py-3.5 text-xs text-slate-600">{p.paymentMethod}</td>
              <td className="px-5 py-3.5">
                <StatusBadge status={p.status} />
              </td>
              <td className="px-5 py-3.5 text-xs text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>
              <td className="px-5 py-3.5 flex items-center gap-2">
                <Link to={`/worker/invoices/${p._id}`}>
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

export default WorkerPaymentHistory;
