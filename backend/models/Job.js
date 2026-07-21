const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Job description is required']
    },
    requiredSkills: [{ type: String, required: true }],
    minExperienceYears: {
      type: Number,
      default: 0
    },
    location: {
      type: String,
      default: 'Remote'
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'internship', 'contract'],
      default: 'full-time'
    },
    salaryRange: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'PKR' }
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'draft'],
      default: 'open'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
