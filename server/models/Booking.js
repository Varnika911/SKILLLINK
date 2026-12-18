import mongoose from 'mongoose';

const ProgressNoteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true },
    status: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: true }
);

const BookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      unique: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required']
    },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      default: null
    },
    workerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    targetWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      default: null
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceCategory',
      required: [true, 'Service category is required']
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [160, 'Job title cannot exceed 160 characters']
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters']
    },
    serviceLocation: {
      address: { type: String, required: [true, 'Service address is required'], trim: true },
      city: { type: String, required: [true, 'City is required'], trim: true },
      state: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
      landmark: { type: String, trim: true, default: '' },
      geo: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null }
      }
    },
    preferredDate: {
      type: Date,
      required: [true, 'Preferred date is required']
    },
    preferredTime: {
      type: String,
      required: [true, 'Preferred time is required'],
      trim: true
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: [0, 'Budget cannot be negative']
    },
    additionalRequirements: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: [
        'Pending',
        'Quotation Received',
        'Confirmed',
        'In Progress',
        'Completed',
        'Cancelled',
        'Disputed'
      ],
      default: 'Pending'
    },
    acceptedQuotation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quotation',
      default: null
    },
    agreedPrice: {
      type: Number,
      default: 0
    },
    workerAccepted: {
      type: Boolean,
      default: false
    },
    workerMarkedComplete: {
      type: Boolean,
      default: false
    },
    customerConfirmedCompletion: {
      type: Boolean,
      default: false
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Pending', 'Paid', 'Refunded'],
      default: 'Unpaid'
    },
    progressNotes: [ProgressNoteSchema],
    startedAt: { type: Date },
    completedAt: { type: Date },
    cancelledAt: { type: Date },
    cancellationReason: { type: String, default: '' }
  },
  {
    timestamps: true
  }
);

BookingSchema.pre('save', async function (next) {
  if (!this.bookingNumber) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const stamp = Date.now().toString().slice(-5);
    this.bookingNumber = `SL-${new Date().getFullYear()}-${stamp}${rand}`;
  }
  next();
});

BookingSchema.index({ customer: 1, status: 1, createdAt: -1 });
BookingSchema.index({ worker: 1, status: 1, createdAt: -1 });
BookingSchema.index({ workerUser: 1, status: 1 });
BookingSchema.index({ category: 1, status: 1 });
BookingSchema.index({ 'serviceLocation.city': 1, status: 1 });

export default mongoose.model('Booking', BookingSchema);
