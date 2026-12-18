import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      unique: true
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      required: true
    },
    workerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    promoCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: ''
    },
    platformFee: {
      type: Number,
      default: 0,
      min: 0
    },
    finalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    workerPayout: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMethod: {
      type: String,
      enum: ['Online', 'Cash'],
      required: true
    },
    gateway: {
      type: String,
      enum: ['Razorpay', 'MockRazorpay', 'Cash'],
      default: 'MockRazorpay'
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
      default: 'Pending'
    },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    paidAt: { type: Date }
  },
  {
    timestamps: true
  }
);

PaymentSchema.pre('save', function (next) {
  if (!this.invoiceNumber) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const stamp = Date.now().toString().slice(-5);
    this.invoiceNumber = `INV-${new Date().getFullYear()}-${stamp}${rand}`;
  }
  next();
});

PaymentSchema.index({ booking: 1 });
PaymentSchema.index({ customer: 1, createdAt: -1 });
PaymentSchema.index({ workerUser: 1, status: 1, createdAt: -1 });
PaymentSchema.index({ status: 1 });

export default mongoose.model('Payment', PaymentSchema);
