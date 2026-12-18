import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import Worker from '../models/Worker.js';
import Promotion from '../models/Promotion.js';
import { getRazorpayClient, isRazorpayConfigured, verifyRazorpaySignature } from '../utils/paymentHelper.js';
import { createNotification } from '../utils/notificationHelper.js';
import { sendEmail } from '../utils/emailService.js';

const computeDiscount = (promo, baseAmount) => {
  if (!promo) return 0;
  let discount =
    promo.discountType === 'percentage'
      ? Math.round((baseAmount * promo.discountValue) / 100)
      : promo.discountValue;
  if (promo.maxDiscount > 0) {
    discount = Math.min(discount, promo.maxDiscount);
  }
  return Math.min(discount, baseAmount);
};

export const validatePromoCode = async (req, res, next) => {
  try {
    const { code, amount } = req.body;
    if (!code) {
      res.status(400);
      throw new Error('Promo code is required');
    }

    const promo = await Promotion.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
      validUntil: { $gte: new Date() }
    });

    if (!promo || promo.usedCount >= promo.usageLimit) {
      res.status(404);
      throw new Error('Promo code is invalid, expired, or usage limit reached');
    }

    const baseAmount = Number(amount || 0);
    if (baseAmount < promo.minOrderAmount) {
      res.status(400);
      throw new Error(`Minimum order amount for ${promo.code} is ₹${promo.minOrderAmount}`);
    }

    const discountAmount = computeDiscount(promo, baseAmount);
    res.json({
      success: true,
      data: {
        code: promo.code,
        title: promo.title,
        discountAmount,
        finalAmount: Math.max(0, baseAmount - discountAmount)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const initiatePayment = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod = 'Online', promoCode } = req.body;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the booking customer can initiate payment');
    }

    if (!booking.worker || !booking.workerUser) {
      res.status(400);
      throw new Error('Cannot pay for a booking without an assigned worker');
    }

    if (booking.paymentStatus === 'Paid') {
      res.status(400);
      throw new Error('This booking has already been paid');
    }

    const baseAmount = Number(booking.agreedPrice || booking.budget || 0);
    if (baseAmount <= 0) {
      res.status(400);
      throw new Error('Invalid booking amount');
    }

    let discountAmount = 0;
    let appliedCode = '';
    if (promoCode && promoCode.trim()) {
      const promo = await Promotion.findOne({
        code: promoCode.trim().toUpperCase(),
        isActive: true,
        validUntil: { $gte: new Date() }
      });
      if (!promo || promo.usedCount >= promo.usageLimit) {
        res.status(400);
        throw new Error('Promo code is invalid or expired');
      }
      if (baseAmount < promo.minOrderAmount) {
        res.status(400);
        throw new Error(`Minimum order amount for ${promo.code} is ₹${promo.minOrderAmount}`);
      }
      discountAmount = computeDiscount(promo, baseAmount);
      appliedCode = promo.code;
    }

    const finalAmount = Math.max(1, baseAmount - discountAmount);
    const platformFee = Math.round(finalAmount * 0.05);
    const workerPayout = Math.max(0, finalAmount - platformFee);

    if (paymentMethod === 'Cash') {
      const payment = await Payment.create({
        booking: booking._id,
        customer: booking.customer,
        worker: booking.worker,
        workerUser: booking.workerUser,
        amount: baseAmount,
        discountAmount,
        promoCode: appliedCode,
        platformFee,
        finalAmount,
        workerPayout,
        paymentMethod: 'Cash',
        gateway: 'Cash',
        status: 'Completed',
        paidAt: new Date()
      });

      booking.paymentStatus = 'Paid';
      await booking.save();
      await Worker.findByIdAndUpdate(booking.worker, { $inc: { totalEarnings: workerPayout } });
      if (appliedCode) {
        await Promotion.updateOne({ code: appliedCode }, { $inc: { usedCount: 1 } });
      }

      await Promise.all([
        createNotification({
          recipient: booking.workerUser,
          sender: req.user._id,
          type: 'payment',
          title: 'Cash Payment Recorded',
          message: `${req.user.name} recorded cash payment of ₹${finalAmount} for "${booking.title}".`,
          link: '/worker/payments',
          relatedId: payment._id
        }),
        createNotification({
          recipient: req.user._id,
          type: 'payment',
          title: 'Payment Completed',
          message: `Cash payment of ₹${finalAmount} recorded (Invoice ${payment.invoiceNumber}).`,
          link: `/customer/invoices/${payment._id}`,
          relatedId: payment._id
        })
      ]);

      return res.status(201).json({
        success: true,
        message: 'Cash payment recorded successfully',
        data: { payment, mockMode: false }
      });
    }

    // Online payment via Razorpay or Development Mock Mode
    const razorpayConfigured = isRazorpayConfigured();
    let orderId = `order_mock_${Date.now()}`;

    if (razorpayConfigured) {
      const rzClient = getRazorpayClient();
      const order = await rzClient.orders.create({
        amount: Math.round(finalAmount * 100),
        currency: 'INR',
        receipt: booking.bookingNumber
      });
      orderId = order.id;
    }

    const payment = await Payment.create({
      booking: booking._id,
      customer: booking.customer,
      worker: booking.worker,
      workerUser: booking.workerUser,
      amount: baseAmount,
      discountAmount,
      promoCode: appliedCode,
      platformFee,
      finalAmount,
      workerPayout,
      paymentMethod: 'Online',
      gateway: razorpayConfigured ? 'Razorpay' : 'MockRazorpay',
      status: 'Pending',
      razorpayOrderId: orderId
    });

    booking.paymentStatus = 'Pending';
    await booking.save();

    res.status(201).json({
      success: true,
      message: razorpayConfigured ? 'Razorpay order created' : 'Mock payment order created (Development Mode)',
      data: {
        payment,
        orderId,
        amountInPaise: Math.round(finalAmount * 100),
        currency: 'INR',
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key',
        mockMode: !razorpayConfigured
      }
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { paymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const payment = await Payment.findById(paymentId);

    if (!payment) {
      res.status(404);
      throw new Error('Payment record not found');
    }

    if (payment.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to verify this payment');
    }

    const valid = verifyRazorpaySignature({
      orderId: razorpayOrderId || payment.razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature
    });

    if (!valid) {
      payment.status = 'Failed';
      await payment.save();
      res.status(400);
      throw new Error('Payment signature verification failed');
    }

    payment.status = 'Completed';
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.paidAt = new Date();
    await payment.save();

    const booking = await Booking.findByIdAndUpdate(
      payment.booking,
      { $set: { paymentStatus: 'Paid' } },
      { new: true }
    );

    await Worker.findByIdAndUpdate(payment.worker, { $inc: { totalEarnings: payment.workerPayout } });

    if (payment.promoCode) {
      await Promotion.updateOne({ code: payment.promoCode }, { $inc: { usedCount: 1 } });
    }

    await Promise.all([
      createNotification({
        recipient: payment.workerUser,
        sender: req.user._id,
        type: 'payment',
        title: 'Payment Credited',
        message: `You received ₹${payment.workerPayout} for "${booking?.title || 'Service Booking'}".`,
        link: '/worker/earnings',
        relatedId: payment._id
      }),
      createNotification({
        recipient: payment.customer,
        type: 'payment',
        title: 'Payment Successful',
        message: `Payment of ₹${payment.finalAmount} completed. Invoice ${payment.invoiceNumber} is ready.`,
        link: `/customer/invoices/${payment._id}`,
        relatedId: payment._id
      })
    ]);

    await sendEmail({
      to: req.user.email,
      subject: `SkillLink Invoice ${payment.invoiceNumber}`,
      text: `Thank you for your payment of ₹${payment.finalAmount} on SkillLink.`
    });

    res.json({
      success: true,
      message: 'Payment verified and completed successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

export const getPayments = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'customer') query.customer = req.user._id;
    else if (req.user.role === 'worker') query.workerUser = req.user._id;

    const payments = await Payment.find(query)
      .populate('booking', 'bookingNumber title status serviceLocation')
      .populate('customer', 'name email phone')
      .populate('workerUser', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
};

export const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({
        path: 'booking',
        populate: { path: 'category', select: 'name' }
      })
      .populate('customer', 'name email phone location')
      .populate('workerUser', 'name email phone location');

    if (!payment) {
      res.status(404);
      throw new Error('Payment / Invoice not found');
    }

    const isCustomer = payment.customer._id.toString() === req.user._id.toString();
    const isWorker = payment.workerUser._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isWorker && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this invoice');
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};
