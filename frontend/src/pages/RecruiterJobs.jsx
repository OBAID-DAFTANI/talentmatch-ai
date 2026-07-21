import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', requiredSkills: '', minExperienceYears: 0, location: '', employmentType: 'full-time'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadJobs = async () => {
    const { data } = await api.get('/jobs');
    setJobs(data);
  };

  useEffect(() => { loadJobs(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/jobs', {
        ...form,
        requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        minExperienceYears: Number(form.minExperienceYears)
      });
      setShowForm(false);
      setForm({ title: '', description: '', requiredSkills: '', minExperienceYears: 0, location: '', employmentType: 'full-time' });
      loadJobs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post job');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 mb-6">
        <h1 className="text-2xl font-bold">My job postings</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary w-full sm:w-auto">
          {showForm ? 'Cancel' : 'Post a new job'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4 mb-8">
          <input
            required
            placeholder="Job title"
            className="input-field"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            required
            placeholder="Job description"
            rows={3}
            className="input-field"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <input
            required
            placeholder="Required skills (comma-separated, e.g. react, node.js, mongodb)"
            className="input-field"
            value={form.requiredSkills}
            onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="number"
              min={0}
              placeholder="Min. years experience"
              className="input-field"
              value={form.minExperienceYears}
              onChange={(e) => setForm({ ...form, minExperienceYears: e.target.value })}
            />
            <input
              placeholder="Location"
              className="input-field"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <select
              className="input-field"
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
            </select>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Posting...' : 'Post job'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {jobs.length === 0 && <p className="text-ink/50">You haven't posted any jobs yet.</p>}
        {jobs.map((job) => (
          <Link
            key={job._id}
            to={`/recruiter/jobs/${job._id}/applicants`}
            className="card flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0 hover:border-brand-400 transition-colors block"
          >
            <div className="min-w-0">
              <h3 className="font-semibold">{job.title}</h3>
              <p className="text-sm text-ink/60">{job.location} · {job.employmentType}</p>
            </div>
            <span className="text-brand-600 text-sm font-medium shrink-0">View applicants →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
