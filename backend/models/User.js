const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false
    },
    role: {
      type: String,
      enum: ['candidate', 'recruiter', 'admin'],
      default: 'candidate'
    },

    // --- Candidate-specific fields ---
    resumeUrl: {
      type: String,
      default: null
    },
    parsedProfile: {
      skills: [{ type: String }],
      experienceYears: { type: Number, default: 0 },
      education: [
        {
          degree: String,
          institution: String,
          cgpa: Number,
          graduationYear: Number
        }
      ],
      rawText: { type: String, select: false }
    },

    // GitHub Skill Verification Module fields
    githubUsername: {
      type: String,
      default: null
    },
    githubVerifiedSkills: [
      {
        skill: String,
        confidence: Number, // 0-100, based on repo activity/language usage
        evidenceRepoCount: Number
      }
    ],

    // Skill-Gap & Career Roadmap Module
    careerGoalTitle: {
      type: String,
      default: null
    },
    skillGapReport: {
      targetRole: String,
      missingSkills: [String],
      recommendedResources: [String],
      generatedAt: Date
    },

    // --- Recruiter-specific fields ---
    companyName: {
      type: String,
      default: null
    },
    companyWebsite: {
      type: String,
      default: null
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
