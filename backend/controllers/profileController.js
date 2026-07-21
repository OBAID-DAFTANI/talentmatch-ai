const axios = require('axios');
const User = require('../models/User');
const Job = require('../models/Job');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// @route POST /api/profile/github-verify  (candidate only)
// Module 4: connects a candidate's GitHub username and verifies their claimed skills
// against real repository/language activity.
const verifyGithub = async (req, res) => {
  try {
    const { githubUsername } = req.body;
    if (!githubUsername) {
      return res.status(400).json({ message: 'githubUsername is required' });
    }

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/github-verify`, { githubUsername });
    const verifiedSkills = aiResponse.data.verifiedSkills;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { githubUsername, githubVerifiedSkills: verifiedSkills },
      { new: true }
    ).select('-password');

    return res.status(200).json({
      message: 'GitHub profile verified successfully',
      githubUsername: user.githubUsername,
      verifiedSkills: user.githubVerifiedSkills
    });
  } catch (error) {
    const detail = error.response?.data?.detail || error.message;
    return res.status(500).json({ message: 'GitHub verification failed', error: detail });
  }
};

// @route GET /api/profile/skill-gap/:jobId  (candidate only)
// Module 5: generates a personalized skill-gap report comparing the candidate's
// current skills against a specific job's requirements.
const getSkillGap = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const candidate = await User.findById(req.user._id);
    if (!candidate.parsedProfile?.skills?.length) {
      return res.status(400).json({ message: 'Please upload your resume first' });
    }

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/skill-gap`, {
      candidateSkills: candidate.parsedProfile.skills,
      targetJobTitle: job.title,
      jobRequiredSkills: job.requiredSkills
    });

    // Cache the latest report on the user document for quick access later
    candidate.skillGapReport = {
      targetRole: job.title,
      missingSkills: aiResponse.data.missingSkills,
      recommendedResources: aiResponse.data.recommendedResources.map(
        (r) => `${r.skill}: ${r.resources.join(', ')}`
      ),
      generatedAt: new Date()
    };
    await candidate.save();

    return res.status(200).json(aiResponse.data);
  } catch (error) {
    const detail = error.response?.data?.detail || error.message;
    return res.status(500).json({ message: 'Skill-gap report generation failed', error: detail });
  }
};

module.exports = { verifyGithub, getSkillGap };
