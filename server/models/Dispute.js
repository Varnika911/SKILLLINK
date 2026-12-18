import mongoose from 'mongoose';

const EvidenceSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true }
  },
  { _id: false }
);

const DisputeSchema = new mongoose.Schema(
  {
    disputeNumber: {
      type: String,
      unique: true
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking is required']
    },
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    againstUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    category: {
      type: String,
      enum: [
        'Service Quality',
        'Pricing / Overcharge',
        'No Show / Delay',
        'Misconduct',
        'Payment Issue',
        'Damage',
        'Other'
      ],
      required: [true, 'Dispute category is required']
    },
    description: {
      type: String,
      required: [true, 'Dispute description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    evidenceFiles: [EvidenceSchema],
    status: {
      type: String,
      enum: ['Open', 'Under Investigation', 'Resolved', 'Closed'],
      default: 'Open'
    },
    resolutionNotes: {
      type: String,
      trim: true,
      default: ''
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

DisputeSchema.pre('save', function (next) {
  if (!this.disputeNumber) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const stamp = Date.now().toString().slice(-4);
    this.disputeNumber = `DSP-${new Date().getFullYear()}-${stamp}${rand}`;
  }
  next();
});

DisputeSchema.index({ booking: 1, status: 1 });
DisputeSchema.index({ raisedBy: 1, createdAt: -1 });

export default mongoose.model('Dispute', DisputeSchema);
