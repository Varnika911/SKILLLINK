import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CreditCard, Banknote, Tag, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const PaymentPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('Online');
  const [promoCode, setPromoCode] = useState('');
  const [availablePromos, setAvailablePromos] = useState([]);
  const [promoPreview, setPromoPreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get(`/bookings/${bookingId}`), api.get('/promotions').catch(() => ({ data: { data: [] } }))])
      .then(([bRes, pRes]) => {
        setBooking(bRes.data.data);
        setAvailablePromos(pRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, [bookingId]);

  const baseAmount = Number(booking?.agreedPrice || booking?.budget || 0);
  const discount = promoPreview?.discountAmount || 0;
  const finalAmount = Math.max(1, baseAmount - discount);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await api.post('/payments/validate-promo', { code: promoCode.trim(), amount: baseAmount });
      setPromoPreview(res.data.data);
      showToast(`Promo ${res.data.data.code} applied! Saved ₹${res.data.data.discountAmount}`);
    } catch (err) {
      setPromoPreview(null);
      showToast(err.response?.data?.message || 'Invalid promo code', 'error');
    }
  };

  const handlePay = async () => {
    setProcessing(true);
    try {
      const initRes = await api.post('/payments/initiate', {
        bookingId,
        paymentMethod,
        promoCode: promoPreview?.code || ''
      });

      const { payment, orderId, mockMode, amountInPaise, razorpayKeyId } = initRes.data.data;

      if (paymentMethod === 'Cash') {
        showToast('Cash payment recorded!');
        return navigate(`/customer/invoices/${payment._id}`);
      }

      if (mockMode || !window.Razorpay) {
        // Development Mock Razorpay Flow
        const verifyRes = await api.post('/payments/verify', {
          paymentId: payment._id,
          razorpayOrderId: orderId,
          razorpayPaymentId: `pay_mock_${Date.now()}`,
          razorpaySignature: `mock_sig_${Date.now()}`
        });
        showToast('Online payment completed (Development Mock Mode)!');
        return navigate(`/customer/invoices/${verifyRes.data.data._id}`);
      }

      const rzp = new window.Razorpay({
        key: razorpayKeyId,
        amount: amountInPaise,
        currency: 'INR',
        name: 'SkillLink Marketplace',
        description: booking.title,
        order_id: orderId,
        handler: async (response) => {
          const vRes = await api.post('/payments/verify', {
            paymentId: payment._id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          });
          showToast('Payment verified and completed!');
          navigate(`/customer/invoices/${vRes.data.data._id}`);
        }
      });
      rzp.open();
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Checkout">
        <Loader text="Preparing payment summary..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Complete Payment" subtitle={`Booking ${booking?.bookingNumber} · ${booking?.title}`}>
      <div className="max-w-3xl grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="md:col-span-3 space-y-6">
          <Card title="Select Payment Method">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('Online')}
                className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  paymentMethod === 'Online'
                    ? 'border-indigo-700 bg-indigo-50/70'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="text-indigo-700" size={22} />
                <div>
                  <p className="font-bold text-sm text-slate-900">Online Payment (Razorpay / Mock Dev Gateway)</p>
                  <p className="text-xs text-slate-500">UPI, Cards, Netbanking with instant invoice generation</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Cash')}
                className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  paymentMethod === 'Cash'
                    ? 'border-indigo-700 bg-indigo-50/70'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Banknote className="text-emerald-600" size={22} />
                <div>
                  <p className="font-bold text-sm text-slate-900">Cash Payment to Worker</p>
                  <p className="text-xs text-slate-500">Record direct cash settlement and generate digital receipt</p>
                </div>
              </button>
            </div>
          </Card>

          <Card title="Apply Promotional Code">
            <div className="flex gap-2">
              <Input
                placeholder="Try WELCOME20 or SKILL150"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              />
              <Button variant="outline" onClick={handleApplyPromo}>
                <Tag size={15} /> Apply
              </Button>
            </div>
            {availablePromos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {availablePromos.map((pr) => (
                  <button
                    key={pr._id}
                    type="button"
                    onClick={() => setPromoCode(pr.code)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                  >
                    {pr.code} · {pr.discountType === 'percentage' ? `${pr.discountValue}% off` : `₹${pr.discountValue} off`}
                  </button>
                ))}
              </div>
            )}
            {promoPreview && (
              <p className="text-xs text-emerald-700 font-semibold mt-2">
                Applied {promoPreview.code}: -₹{promoPreview.discountAmount} ({promoPreview.title})
              </p>
            )}
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card title="Order Summary">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Service Amount</span>
                <span className="font-semibold">₹{baseAmount}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="pt-3 border-t border-slate-100 flex justify-between text-base">
                <span className="font-bold">Total Payable</span>
                <span className="font-extrabold text-indigo-800">₹{finalAmount}</span>
              </div>
            </div>

            <Button className="w-full mt-6" onClick={handlePay} disabled={processing || booking?.paymentStatus === 'Paid'}>
              {booking?.paymentStatus === 'Paid'
                ? 'Already Paid'
                : processing
                ? 'Processing...'
                : `Pay ₹${finalAmount}`}
            </Button>

            <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-4">
              <ShieldCheck size={14} className="text-indigo-600 shrink-0" />
              Server-side payment verification. Card details are never stored.
            </p>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PaymentPage;
