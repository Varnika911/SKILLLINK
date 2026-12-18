import mongoose from 'mongoose';

const QuotationSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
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
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    proposedPrice: {
      type: Number,
      required: [true, 'Proposed price is required'],
      min: [1, 'Proposed price must be positive']
    },
    additionalCharges: {
      type: Number,
      default: 0,
      min: [0, 'Additional charges cannot be negative']
    },
    totalAmount: {
      type: Number,
      min: 0
    },
    estimatedCompletionTime: {
      type: String,
      required: [true, 'Estimated completion time is required'],
      trim: true
    },
    workDescription: {
      type: String,
      required: [true, 'Work description is required'],
      trim: true,
      maxlength: [2000, 'Work description cannot exceed 2000 characters']
    },
    validUntil: {
      type: Date,
      required: [true, 'Quotation validity date is required']
    },
    status: {
      type: String,
      enum: ['Pending', 'Revision Requested', 'Accepted', 'Rejected', 'Withdrawn'],
      default: 'Pending'
    },
    customerNote: {
      type: String,
      trim: true,
      default: ''
    },
    revisionCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

QuotationSchema.pre('save', function (next) {
  this.totalAmount = Number(this.proposedPrice || 0) + Number(this.additionalCharges || 0);
  next();
});

QuotationSchema.index({ booking: 1, worker: 1 }, { unique: true });
QuotationSchema.index({ workerUser: 1, status: 1, createdAt: -1 });
QuotationSchema.index({ customer: 1, status: 1 });

export default mongoose.model('Quotation', QuotationSchema);
