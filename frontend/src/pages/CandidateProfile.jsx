import { useState } from 'react';
import api from '../api/client';

export default function CandidateProfile() {
  const [file, setFile] = useState(null);
  const [profile, setProfile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');

  const [githubUsername, setGithubUsername] = useState('');
  const [verifiedSkills, setVerifiedSkills] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [githubMessage, setGithubMessage] = useState('');

  // Module 7: ATS score
  const [atsResult, setAtsResult] = useState(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const [atsMessage, setAtsMessage] = useState('');

  // Module 8: LLM feedback
  const [feedback, setFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const handleAtsScore = async () => {
    setAtsLoading(true);
    setAtsMessage('');
    try {
      const { data } = await api.get('/resume/ats-score');
      setAtsResult(data);
    } catch (err) {
      setAtsMessage(err.response?.data?.message || err.response?.data?.error || 'ATS check failed');
    } finally {
      setAtsLoading(false);
    }
  };

  const handleAiFeedback = async () => {
    setFeedbackLoading(true);
    setFeedbackMessage('');
    try {
      const { data } = await api.get('/resume/ai-feedback');
      setFeedback(data);
    } catch (err) {
      setFeedbackMessage(err.response?.data?.error || err.response?.data?.message || 'AI feedback unavailable');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setUploadMessage('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(data.profile);
      setUploadMessage('Resume parsed successfully.');
    } catch (err) {
      setUploadMessage(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleVerifyGithub = async (e) => {
    e.preventDefault();
    if (!githubUsername) return;
    setVerifying(true);
    setGithubMessage('');

    try {
      const { data } = await api.post('/profile/github-verify', { githubUsername });
      setVerifiedSkills(data.verifiedSkills);
      setGithubMessage('GitHub profile verified.');
    } catch (err) {
      setGithubMessage(err.response?.data?.message || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 sm:space-y-8">
      <h1 className="text-2xl font-bold">My profile</h1>

      {/* Resume upload — Module 2 */}
      <div className="card">
        <h2 className="font-semibold mb-1">Resume</h2>
        <p className="text-sm text-ink/60 mb-4">Upload a PDF or DOCX resume to auto-fill your profile.</p>

        <form onSubmit={handleUpload} className="flex flex-col sm:flex-row gap-3">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setFile(e.target.files[0])}
            className="input-field !py-1.5 min-w-0"
          />
          <button type="submit" disabled={uploading || !file} className="btn-primary shrink-0 w-full sm:w-auto">
            {uploading ? 'Parsing...' : 'Upload'}
          </button>
        </form>

        {uploadMessage && <p className="text-sm text-ink/60 mt-3">{uploadMessage}</p>}

        {profile && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-sm font-medium mb-2">Detected skills</p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {profile.skills.map((s) => (
                <span key={s} className="tag bg-brand-50 text-brand-600">{s}</span>
              ))}
            </div>
            <p className="text-sm text-ink/60">Experience: {profile.experienceYears} years</p>
          </div>
        )}
      </div>

      {/* GitHub verification — Module 4 */}
      <div className="card">
        <h2 className="font-semibold mb-1">GitHub verification</h2>
        <p className="text-sm text-ink/60 mb-4">
          Connect your GitHub to back up your skills with real repository activity.
        </p>

        <form onSubmit={handleVerifyGithub} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="your-github-username"
            value={githubUsername}
            onChange={(e) => setGithubUsername(e.target.value)}
            className="input-field"
          />
          <button type="submit" disabled={verifying} className="btn-primary shrink-0 w-full sm:w-auto">
            {verifying ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        {githubMessage && <p className="text-sm text-ink/60 mt-3">{githubMessage}</p>}

        {verifiedSkills && verifiedSkills.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border space-y-2">
            {verifiedSkills.map((s) => (
              <div key={s.skill} className="flex items-center justify-between text-sm">
                <span className="font-mono">{s.skill}</span>
                <span className="text-teal-600 font-medium">{s.confidence}% confidence · {s.evidenceRepoCount} repos</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ATS Score — Module 7 */}
      <div className="card">
        <h2 className="font-semibold mb-1">ATS Score</h2>
        <p className="text-sm text-ink/60 mb-4">
          Check how well your resume would survive automated Applicant Tracking Systems — with a transparent, rule-by-rule breakdown.
        </p>

        <button onClick={handleAtsScore} disabled={atsLoading} className="btn-primary">
          {atsLoading ? 'Checking...' : 'Check my ATS score'}
        </button>

        {atsMessage && <p className="text-sm text-red-500 mt-3">{atsMessage}</p>}

        {atsResult && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-3 mb-1">
              <span className={`text-3xl font-bold ${atsResult.atsScore >= 80 ? 'text-teal-600' : atsResult.atsScore >= 60 ? 'text-amber-600' : 'text-red-500'}`}>
                {atsResult.atsScore}/100
              </span>
            </div>
            <p className="text-sm text-ink/60 mb-4">{atsResult.verdict}</p>
            <div className="space-y-2">
              {atsResult.breakdown.map((c) => (
                <div key={c.check} className="text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="font-medium">{c.passed ? '✅' : '⚠️'} {c.check}</span>
                    <span className="text-ink/50">{c.score} pts</span>
                  </div>
                  {!c.passed && <p className="text-xs text-ink/60 ml-6">{c.tip}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Resume Feedback — Module 8 (LLM-assisted, optional) */}
      <div className="card">
        <h2 className="font-semibold mb-1">AI Resume Feedback</h2>
        <p className="text-sm text-ink/60 mb-4">
          Get qualitative feedback on your resume from an LLM — strengths, weaknesses, and specific fixes.
        </p>

        <button onClick={handleAiFeedback} disabled={feedbackLoading} className="btn-primary">
          {feedbackLoading ? 'Analyzing...' : 'Get AI feedback'}
        </button>

        {feedbackMessage && <p className="text-sm text-amber-600 mt-3">{feedbackMessage}</p>}

        {feedback && (
          <div className="mt-4 pt-4 border-t border-border space-y-4">
            <p className="text-sm">{feedback.overallImpression}</p>

            {feedback.suggestedHeadline && (
              <div className="text-sm">
                <p className="font-medium mb-1">Suggested headline</p>
                <p className="italic text-ink/70">"{feedback.suggestedHeadline}"</p>
              </div>
            )}

            {feedback.strengths?.length > 0 && (
              <div className="text-sm">
                <p className="font-medium mb-1">Strengths</p>
                <ul className="space-y-1">
                  {feedback.strengths.map((s, i) => (
                    <li key={i} className="text-ink/70">✅ {s}</li>
                  ))}
                </ul>
              </div>
            )}

            {feedback.improvements?.length > 0 && (
              <div className="text-sm">
                <p className="font-medium mb-1">Improvements</p>
                <div className="space-y-2">
                  {feedback.improvements.map((imp, i) => (
                    <div key={i} className="border-l-2 border-amber-400 pl-3">
                      <p className="text-ink/80">{imp.issue}</p>
                      <p className="text-xs text-ink/60">Fix: {imp.fix}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
