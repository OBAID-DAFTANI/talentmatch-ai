import { useEffect, useState } from 'react';
import api from '../api/client';

export default function CandidateJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/jobs').then((res) => setJobs(res.data)).finally(() => setLoading(false));
  }, []);

  const handleApply = async (jobId) => {
    setApplyingId(jobId);
    setMessage('');
    try {
      await api.post('/applications', { jobId });
      setMessage('Application submitted — check "My applications" for your match score breakdown.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplyingId(null);
    }
  };

  if (loading) return <div className="text-center py-20 text-ink/50">Loading jobs...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="text-2xl font-bold mb-6">Browse jobs</h1>

      {message && (
        <div className="bg-brand-50 text-brand-600 text-sm rounded-xl px-4 py-2.5 mb-6">{message}</div>
      )}

      <div className="space-y-4">
        {jobs.length === 0 && <p className="text-ink/50">No open jobs right now.</p>}
        {jobs.map((job) => (
          <div key={job._id} className="card flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
            <div className="min-w-0">
              <h3 className="font-semibold text-lg">{job.title}</h3>
              <p className="text-sm text-ink/60 mb-2">
                {job.recruiter?.companyName || job.recruiter?.name} · {job.location} · {job.employmentType}
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {job.requiredSkills.map((skill) => (
                  <span key={skill} className="tag bg-brand-50 text-brand-600">{skill}</span>
                ))}
              </div>
              <p className="text-sm text-ink/70 line-clamp-2">{job.description}</p>
            </div>
            <button
              onClick={() => handleApply(job._id)}
              disabled={applyingId === job._id}
              className="btn-primary shrink-0 w-full sm:w-auto"
            >
              {applyingId === job._id ? 'Applying...' : 'Apply'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
