const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const User = require('../models/User');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = `${req.user._id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOCX files are allowed'), false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB max

// @route POST /api/resume/upload  (candidate only)
// Saves the resume file, sends it to the AI microservice for parsing, and stores the
// structured profile (skills, experience, education) on the candidate's User document.
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No resume file uploaded' });
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const formData = new FormData();
    formData.append('file', fileBuffer, req.file.originalname);

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/parse-resume`, formData, {
      headers: formData.getHeaders()
    });

    const parsedProfile = aiResponse.data;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        resumeUrl: `/uploads/resumes/${req.file.filename}`,
        parsedProfile: {
          skills: parsedProfile.skills,
          experienceYears: parsedProfile.experienceYears,
          education: parsedProfile.education,
          rawText: parsedProfile.rawText
        }
      },
      { new: true }
    ).select('-password -parsedProfile.rawText');

    return res.status(200).json({
      message: 'Resume uploaded and parsed successfully',
      profile: user.parsedProfile,
      resumeUrl: user.resumeUrl
    });
  } catch (error) {
    const detail = error.response?.data?.detail || error.message;
    return res.status(500).json({ message: 'Resume upload/parsing failed', error: detail });
  }
};

// @route GET /api/resume/ats-score  (candidate only)
// Sends the candidate's stored resume text to the AI service's rule-based
// ATS checker (Module 7) and returns the score + per-check breakdown.
const getAtsScore = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+parsedProfile.rawText');
    const rawText = user?.parsedProfile?.rawText;
    if (!rawText) {
      return res.status(400).json({ message: 'Upload a resume first' });
    }

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/ats-score`, {
      resumeText: rawText,
      parsedSkills: user.parsedProfile.skills || []
    });

    return res.status(200).json(aiResponse.data);
  } catch (error) {
    const detail = error.response?.data?.detail || error.message;
    return res.status(500).json({ message: 'ATS scoring failed', error: detail });
  }
};

// @route GET /api/resume/ai-feedback  (candidate only)
// Proxies to the AI service's LLM feedback module (Module 8). Returns 503 with
// a clear message if the LLM is not configured — the rest of the app is unaffected.
const getAiFeedback = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+parsedProfile.rawText');
    const rawText = user?.parsedProfile?.rawText;
    if (!rawText) {
      return res.status(400).json({ message: 'Upload a resume first' });
    }

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/resume-feedback`, {
      resumeText: rawText
    });

    return res.status(200).json(aiResponse.data);
  } catch (error) {
    const status = error.response?.status === 503 ? 503 : 500;
    const detail = error.response?.data?.detail || error.message;
    return res.status(status).json({ message: 'AI feedback unavailable', error: detail });
  }
};

module.exports = { upload, uploadResume, getAtsScore, getAiFeedback };
