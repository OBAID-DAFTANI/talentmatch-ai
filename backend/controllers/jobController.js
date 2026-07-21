const Job = require('../models/Job');

// @route POST /api/jobs  (recruiter only)
const createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, recruiter: req.user._id });
    return res.status(201).json(job);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create job', error: error.message });
  }
};

// @route GET /api/jobs  (public, with optional filters)
const getJobs = async (req, res) => {
  try {
    const { skill, location, employmentType } = req.query;
    const filter = { status: 'open' };

    if (skill) filter.requiredSkills = { $in: [new RegExp(skill, 'i')] };
    if (location) filter.location = new RegExp(location, 'i');
    if (employmentType) filter.employmentType = employmentType;

    const jobs = await Job.find(filter).populate('recruiter', 'name companyName').sort({ createdAt: -1 });
    return res.status(200).json(jobs);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch jobs', error: error.message });
  }
};

// @route GET /api/jobs/:id
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name companyName');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    return res.status(200).json(job);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch job', error: error.message });
  }
};

// @route PUT /api/jobs/:id  (owning recruiter only)
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this job' });
    }

    Object.assign(job, req.body);
    await job.save();
    return res.status(200).json(job);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update job', error: error.message });
  }
};

// @route DELETE /api/jobs/:id  (owning recruiter only)
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await job.deleteOne();
    return res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete job', error: error.message });
  }
};

module.exports = { createJob, getJobs, getJobById, updateJob, deleteJob };
