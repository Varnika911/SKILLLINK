import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    docType: {
      type: String,
      enum: ['Government ID', 'Trade Certificate', 'License', 'Insurance', 'Portfolio', 'Other'],
      default: 'Government ID'
    },
    fileUrl: { type: String, required: true },
    fileName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending'
    },
    uploadedAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const WorkerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    headline: {
      type: String,
      trim: true,
      default: 'Skilled Service Professional'
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1500, 'Bio cannot exceed 1500 characters'],
      default: ''
    },
    skills: [{ type: String, trim: true }],
    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ServiceCategory'
      }
    ],
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
      max: 70
    },
    hourlyRate: {
      type: Number,
      default: 350,
      min: 0
    },
    primaryCity: {
      type: String,
      trim: true,
      default: ''
    },
    geo: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    },
    serviceLocations: [{ type: String, trim: true }],
    serviceRadiusKm: {
      type: Number,
      default: 15,
      min: 1,
      max: 200
    },
    availability: {
      type: String,
      enum: ['Available', 'Busy', 'Offline'],
      default: 'Available'
    },
    workingHours: {
      days: {
        type: [String],
        default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '19:00' }
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected'],
      default: 'Pending'
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    verificationNotes: {
      type: String,
      default: ''
    },
    verifiedAt: { type: Date },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    documents: [DocumentSchema],
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    completedJobsCount: {
      type: Number,
      default: 0
    },
    totalEarnings: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

WorkerSchema.index({ categories: 1, isVerified: 1, availability: 1 });
WorkerSchema.index({ primaryCity: 1, experienceYears: -1, averageRating: -1 });
WorkerSchema.index({ verificationStatus: 1 });
WorkerSchema.index({ skills: 1 });

export default mongoose.model('Worker', WorkerSchema);