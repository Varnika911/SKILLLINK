import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, Download } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { downloadInvoicePdf } from '../../utils/invoicePdf';

const InvoicePage = () => {
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const backPath = user?.role === 'admin' ? '/admin/payments' : user?.role === 'worker' ? '/worker/payments' : '/customer/payments';

  useEffect(() => {
    api
      .get(`/payments/${paymentId}`)
      .then((res) => setPayment(res.data.data))
      .finally(() => setLoading(false));
  }, [paymentId]);

  if (loading) {
    return (
      <DashboardLayout title="Invoice">
        <Loader text="Loading invoice..." />
      </DashboardLayout>
    );
  }

  if (!payment) {
    return (
      <DashboardLayout title="Invoice Not Found">
        <p className="text-sm text-slate-500">Invoice could not be found.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Invoice ${payment.invoiceNumber}`}
      action={
        <div className="flex gap-2 print:hidden">
          <Link to={backPath}>
            <Button variant="outline" size="sm">
              <ArrowLeft size={14} /> Back
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer size={14} /> Print
          </Button>
          <Button size="sm" onClick={() => downloadInvoicePdf(payment)}>
            <Download size={14} /> Download PDF
          </Button>
        </div>
      }
    >
      <div className="max-w-3xl">
        <Card>
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-6 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-indigo-900">SkillLink</h2>
              <p className="text-xs text-slate-500">Official Digital Service Invoice</p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm font-bold text-slate-900">{payment.invoiceNumber}</p>
              <p className="text-xs text-slate-500">Issued: {new Date(payment.paidAt || payment.createdAt).toLocaleString()}</p>
              <div className="mt-1">
                <StatusBadge status={payment.status} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6 text-sm">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500 mb-1">Billed To</p>
              <p className="font-bold text-slate-900">{payment.customer?.name}</p>
              <p className="text-slate-600">{payment.customer?.email}</p>
              <p className="text-slate-600">{payment.customer?.phone}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-500 mb-1">Service Provider</p>
              <p className="font-bold text-slate-900">{payment.workerUser?.name}</p>
              <p className="text-slate-600">{payment.workerUser?.email}</p>
              <p className="text-slate-600">{payment.workerUser?.phone}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 overflow-hidden mb-6">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{payment.booking?.title}</p>
                    <p className="text-xs text-slate-500">
                      Booking {payment.booking?.bookingNumber} · {payment.booking?.category?.name}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">₹{payment.amount}</td>
                </tr>
                {payment.discountAmount > 0 && (
                  <tr className="text-emerald-700">
                    <td className="px-4 py-3 text-xs font-semibold">Promo Discount ({payment.promoCode})</td>
                    <td className="px-4 py-3 text-right font-semibold">-₹{payment.discountAmount}</td>
                  </tr>
                )}
              </tbody>
              <tfoot className="bg-indigo-50/70 font-extrabold text-indigo-900">
                <tr>
                  <td className="px-4 py-3">Total Paid ({payment.paymentMethod})</td>
                  <td className="px-4 py-3 text-right text-lg">₹{payment.finalAmount}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="text-xs text-slate-500 space-y-1">
            <p>Gateway: {payment.gateway}</p>
            {payment.razorpayPaymentId && <p>Transaction Reference: {payment.razorpayPaymentId}</p>}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default InvoicePage;
