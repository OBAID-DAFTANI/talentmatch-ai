import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import MatchScoreRing from '../components/MatchScoreRing';

const STATUS_OPTIONS = ['applied', 'shortlisted', 'interview', 'rejected', 'hired'];

export default function JobApplicants() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  // Module 11: side-by-side candidate comparison
  const [selected, setSelected] = useState([]);
  const [comparing, setComparing] = useState(false);

  const toggleSelect = (appId) => {
    setSelected((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId)
        : prev.length >= 3 ? prev  // cap at 3 for readable columns
        : [...prev, appId]
    );
  };

  const load = async () => {
    const { data } = await api.get(`/applications/job/${jobId}`);
    setApplications(data);
  };

  useEffect(() => { load().finally(() => setLoading(false)); }, [jobId]);

  const handleStatusChange = async (appId, status) => {
    await api.put(`/applications/${appId}/status`, { status });
    load();
  };

  if (loading) return <div className="text-center py-20 text-ink/50">Loading applicants...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="text-2xl font-bold mb-1">Applicants</h1>
      <p className="text-ink/60 mb-6">Sorted by match score — highest first.</p>

      {applications.length === 0 && <p className="text-ink/50">No applicants yet.</p>}

      {applications.length >= 2 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 mb-4 bg-canvas rounded-xl px-4 py-3">
          <p className="text-sm text-ink/70">
            Select 2–3 applicants to compare side by side ({selected.length} selected)
          </p>
          <button
            onClick={() => setComparing(!comparing)}
            disabled={selected.length < 2}
            className="btn-primary !py-1.5 text-sm disabled:opacity-40 w-full sm:w-auto"
          >
            {comparing ? 'Hide comparison' : 'Compare'}
          </button>
        </div>
      )}

      {comparing && selected.length >= 2 && (
        <div className="card mb-6 overflow-x-auto">
          <h2 className="font-semibold mb-3">Side-by-side comparison</h2>
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-ink/50">
                <th className="py-2 pr-4 font-medium"></th>
                {selected.map((id) => {
                  const app = applications.find((a) => a._id === id);
                  return <th key={id} className="py-2 pr-4 font-semibold text-ink">{app?.candidate?.name}</th>;
                })}
              </tr>
            </thead>
            <tbody>
              {[
                ['Overall match', (a) => `${a.matchScore?.overall ?? 0}%`],
                ['Skills', (a) => `${a.matchScore?.breakdown?.skillMatch ?? 0}%`],
                ['Experience', (a) => `${a.matchScore?.breakdown?.experienceMatch ?? 0}%`],
                ['Education', (a) => `${a.matchScore?.breakdown?.educationMatch ?? 0}%`],
                ['Semantic fit', (a) => a.matchScore?.breakdown?.semanticFit !== undefined ? `${a.matchScore.breakdown.semanticFit}%` : '—'],
                ['GitHub boost', (a) => `+${a.matchScore?.breakdown?.githubVerificationBoost ?? 0}`],
                ['Matched skills', (a) => (a.matchScore?.matchedSkills || []).join(', ') || '—'],
                ['Missing skills', (a) => (a.matchScore?.missingSkills || []).join(', ') || '—'],
                ['Status', (a) => a.status],
              ].map(([label, getter]) => (
                <tr key={label} className="border-t border-border align-top">
                  <td className="py-2 pr-4 text-ink/60">{label}</td>
                  {selected.map((id) => {
                    const app = applications.find((a) => a._id === id);
                    return <td key={id} className="py-2 pr-4">{app ? getter(app) : '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="space-y-4">
        {applications.map((app) => (
          <div key={app._id} className="card flex flex-col sm:flex-row gap-4 sm:gap-6">
            <div className="flex flex-row sm:flex-col items-center justify-center gap-3">
              <input
                type="checkbox"
                checked={selected.includes(app._id)}
                onChange={() => toggleSelect(app._id)}
                className="w-4 h-4 accent-brand-600 cursor-pointer"
                title="Select for comparison"
              />
              <MatchScoreRing score={app.matchScore?.overall || 0} label="Match" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <h3 className="font-semibold text-lg">{app.candidate?.name}</h3>
                <select
                  value={app.status}
                  onChange={(e) => handleStatusChange(app._id, e.target.value)}
                  className="input-field sm:!w-auto !py-1.5 text-sm"
                >
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <p className="text-sm text-ink/70 mb-3">{app.matchScore?.explanationText}</p>

              <div className="flex flex-wrap gap-1.5 mb-2">
                {app.matchScore?.matchedSkills?.map((s) => (
                  <span key={s} className="tag bg-teal-50 text-teal-600">{s}</span>
                ))}
                {app.matchScore?.missingSkills?.map((s) => (
                  <span key={s} className="tag bg-coral-50 text-coral-600">missing: {s}</span>
                ))}
              </div>

              {app.candidate?.githubUsername && (
                <p className="text-xs text-ink/50">GitHub: {app.candidate.githubUsername}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
