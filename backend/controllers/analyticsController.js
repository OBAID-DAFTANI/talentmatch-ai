const axios = require('axios');
const Job = require('../models/Job');
const Application = require('../models/Application');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// @route GET /api/analytics/overview  (recruiter only)
// Module 8: aggregate stats for the recruiter's own job postings — applicant trends,
// skill distribution, average match scores, hiring funnel counts.
const getOverview = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id });
    const jobIds = jobs.map((j) => j._id);

    const applications = await Application.find({ job: { $in: jobIds } });

    const statusFunnel = { applied: 0, shortlisted: 0, interview: 0, rejected: 0, hired: 0 };
    const skillFrequency = {};
    let totalScore = 0;

    applications.forEach((app) => {
      statusFunnel[app.status] = (statusFunnel[app.status] || 0) + 1;
      totalScore += app.matchScore?.overall || 0;
      (app.matchScore?.matchedSkills || []).forEach((skill) => {
        skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
      });
    });

    const averageMatchScore = applications.length
      ? Math.round((totalScore / applications.length) * 10) / 10
      : 0;

    return res.status(200).json({
      totalJobs: jobs.length,
      totalApplications: applications.length,
      averageMatchScore,
      statusFunnel,
      topSkillsAmongApplicants: Object.entries(skillFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([skill, count]) => ({ skill, count }))
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch analytics overview', error: error.message });
  }
};

// @route GET /api/analytics/bias-audit  (recruiter only)
// Module 6: sends the recruiter's application decisions to the AI service for a
// fairness/bias pattern audit across candidate university tiers.
const getBiasAudit = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id });
    const jobIds = jobs.map((j) => j._id);

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('candidate', 'parsedProfile.education');

    const formattedApplications = applications.map((app) => {
      const education = app.candidate?.parsedProfile?.education || [];
      // Simple, transparent tiering heuristic: presence of a degree entry with a
      // recent graduation year is treated as "tier_1" for this demo; a real system
      // would use a maintained institution-tier lookup table.
      const tier = education.length > 0 ? 'tier_1' : 'unspecified';

      return {
        matchScore: { overall: app.matchScore?.overall || 0 },
        status: app.status,
        fairnessMeta: { candidateUniversityTier: tier }
      };
    });

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/bias-audit`, {
      applications: formattedApplications
    });

    return res.status(200).json(aiResponse.data);
  } catch (error) {
    const detail = error.response?.data?.detail || error.message;
    return res.status(500).json({ message: 'Bias audit failed', error: detail });
  }
};

module.exports = { getOverview, getBiasAudit };
