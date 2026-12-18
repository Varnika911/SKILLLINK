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

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments')
      .then((res) => setPayments(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Payment History" subtitle="All your transactions and downloadable invoices">
      {loading ? (
        <Loader text="Loading payments..." />
      ) : (
        <Table
          headers={['Invoice #', 'Booking', 'Worker', 'Method', 'Amount', 'Status', 'Date', 'Action']}
          data={payments}
          emptyMessage="No payment transactions recorded yet."
          renderRow={(p) => (
            <tr key={p._id} className="hover:bg-slate-50">
              <td className="px-5 py-4 text-xs font-bold text-indigo-700">{p.invoiceNumber}</td>
              <td className="px-5 py-4 text-sm font-medium text-slate-900">{p.booking?.title || 'Service'}</td>
              <td className="px-5 py-4 text-sm text-slate-600">{p.workerUser?.name}</td>
              <td className="px-5 py-4 text-xs text-slate-600">
                {p.paymentMethod} ({p.gateway})
              </td>
              <td className="px-5 py-4 text-sm font-bold text-slate-900">₹{p.finalAmount}</td>
              <td className="px-5 py-4">
                <StatusBadge status={p.status} />
              </td>
              <td className="px-5 py-4 text-xs text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>
              <td className="px-5 py-4 flex items-center gap-2">
                <Link to={`/customer/invoices/${p._id}`}>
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

export default PaymentHistory;
