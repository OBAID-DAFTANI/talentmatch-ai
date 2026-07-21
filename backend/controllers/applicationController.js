const axios = require('axios');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// @route POST /api/applications  (candidate only)
// Applies to a job and triggers the AI microservice to compute an explainable match score
const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const candidate = await User.findById(req.user._id).select('+parsedProfile.rawText');
    if (!candidate.parsedProfile || !candidate.parsedProfile.skills?.length) {
      return res.status(400).json({
        message: 'Please upload and parse your resume before applying'
      });
    }

    const existing = await Application.findOne({ job: jobId, candidate: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied to this job' });
    }

    // --- Call the Python AI microservice for explainable match scoring ---
    let matchResult;
    try {
      const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/match`, {
        candidateSkills: candidate.parsedProfile.skills,
        candidateExperienceYears: candidate.parsedProfile.experienceYears,
        candidateEducation: candidate.parsedProfile.education,
        githubVerifiedSkills: candidate.githubVerifiedSkills,
        jobRequiredSkills: job.requiredSkills,
        jobMinExperienceYears: job.minExperienceYears,
        // Module 6 (semantic fit): full texts enable whole-resume vs whole-JD similarity
        resumeText: candidate.parsedProfile.rawText || null,
        jobDescription: job.description || null
      });
      matchResult = aiResponse.data;
    } catch (aiError) {
      // Graceful fallback if the AI service is unreachable — keeps the core flow working
      matchResult = {
        overall: 0,
        breakdown: { skillMatch: 0, experienceMatch: 0, educationMatch: 0, githubVerificationBoost: 0 },
        matchedSkills: [],
        missingSkills: job.requiredSkills,
        explanationText: 'AI matching service unavailable — score pending recalculation.'
      };
    }

    const application = await Application.create({
      job: jobId,
      candidate: req.user._id,
      matchScore: {
        overall: matchResult.overall,
        breakdown: matchResult.breakdown,
        matchedSkills: matchResult.matchedSkills,
        missingSkills: matchResult.missingSkills,
        explanationText: matchResult.explanationText,
        computedAt: new Date()
      }
    });

    return res.status(201).json(application);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit application', error: error.message });
  }
};

// @route GET /api/applications/my  (candidate view of their own applications)
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate('job', 'title location employmentType')
      .sort({ 'matchScore.overall': -1 });
    return res.status(200).json(applications);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch applications', error: error.message });
  }
};

// @route GET /api/applications/job/:jobId  (recruiter view, sorted by best match first)
const getApplicationsForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view these applications' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('candidate', 'name email parsedProfile githubUsername githubVerifiedSkills')
      .sort({ 'matchScore.overall': -1 });

    return res.status(200).json(applications);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch applications', error: error.message });
  }
};

// @route PUT /api/applications/:id/status  (recruiter updates application status)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    application.status = status;
    await application.save();
    return res.status(200).json(application);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
};

// @route GET /api/applications/:id/what-if  (candidate)
// Module 9: recomputes the match with each missing skill hypothetically added,
// showing the candidate the exact score impact of every upskilling choice.
const getWhatIf = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.candidate.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this application' });
    }

    const candidate = await User.findById(req.user._id).select('+parsedProfile.rawText');

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/what-if`, {
      candidateSkills: candidate.parsedProfile.skills,
      candidateExperienceYears: candidate.parsedProfile.experienceYears,
      candidateEducation: candidate.parsedProfile.education,
      githubVerifiedSkills: candidate.githubVerifiedSkills,
      jobRequiredSkills: application.job.requiredSkills,
      jobMinExperienceYears: application.job.minExperienceYears,
      resumeText: candidate.parsedProfile.rawText || null,
      jobDescription: application.job.description || null
    });

    return res.status(200).json(aiResponse.data);
  } catch (error) {
    const detail = error.response?.data?.detail || error.message;
    return res.status(500).json({ message: 'What-if simulation failed', error: detail });
  }
};

module.exports = { applyToJob, getMyApplications, getApplicationsForJob, updateApplicationStatus, getWhatIf };
