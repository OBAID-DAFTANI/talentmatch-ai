import { useEffect, useState } from 'react';
import api from '../api/client';
import MatchScoreRing from '../components/MatchScoreRing';

const STATUS_STYLES = {
  applied: 'bg-brand-50 text-brand-600',
  shortlisted: 'bg-teal-50 text-teal-600',
  interview: 'bg-amber-50 text-amber-700',
  rejected: 'bg-coral-50 text-coral-600',
  hired: 'bg-teal-50 text-teal-600'
};

// Module 10: visual application journey. Rejected replaces the tail of the path.
const TIMELINE_STEPS = ['applied', 'shortlisted', 'interview', 'hired'];

function StatusTimeline({ status }) {
  const isRejected = status === 'rejected';
  const activeIndex = isRejected ? 1 : TIMELINE_STEPS.indexOf(status);

  const steps = isRejected ? ['applied', 'rejected'] : TIMELINE_STEPS;

  return (
    <div className="flex items-center gap-0 mt-4">
      {steps.map((step, i) => {
        const reached = i <= (isRejected ? 1 : activeIndex);
        const color = isRejected && step === 'rejected'
          ? 'bg-coral-500'
          : reached ? 'bg-teal-500' : 'bg-border';
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-3 h-3 rounded-full ${color}`} />
              <span className={`text-[10px] mt-1 capitalize ${reached ? 'text-ink/80 font-medium' : 'text-ink/40'}`}>
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 flex-1 mx-1 mb-4 ${i < activeIndex ? 'bg-teal-500' : 'bg-border'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// Module 9: What-If skill simulator card
function WhatIfPanel({ appId }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/applications/${appId}/what-if`);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Simulation failed');
    } finally {
      setLoading(false);
    }
  };

  if (!result) {
    return (
      <div className="mt-3">
        <button onClick={run} disabled={loading} className="text-sm text-brand-600 font-medium hover:underline">
          {loading ? 'Simulating...' : '🎯 What if I learn the missing skills?'}
        </button>
        {error && <p className="text-xs text-coral-600 mt-1">{error}</p>}
      </div>
    );
  }

  return (
    <div className="mt-4 pt-4 border-t border-border">
      <p className="text-sm font-medium mb-2">What-if simulator</p>
      {result.simulations.length === 0 ? (
        <p className="text-sm text-ink/60">No missing skills — you already match everything this job asks for. 🎉</p>
      ) : (
        <>
          <div className="space-y-2">
            {result.simulations.map((sim) => (
              <div key={sim.skill} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-0 text-sm bg-canvas rounded-lg px-3 py-2">
                <span>Learn <span className="font-mono font-medium">{sim.skill}</span></span>
                <span className="font-semibold text-teal-600">
                  {result.currentOverall}% → {sim.newOverall}% <span className="text-xs">(+{sim.delta})</span>
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-ink/50 mt-2">
            Learn all of them → score reaches <span className="font-semibold text-ink/80">{result.allSkillsCeiling}%</span>
          </p>
        </>
      )}
    </div>
  );
}

export default function CandidateApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications/my').then((res) => setApplications(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20 text-ink/50">Loading applications...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="text-2xl font-bold mb-6">My applications</h1>

      {applications.length === 0 && (
        <p className="text-ink/50">You haven't applied to any jobs yet.</p>
      )}

      <div className="space-y-4">
        {applications.map((app) => (
          <div key={app._id} className="card flex flex-col sm:flex-row gap-4 sm:gap-6">
            <div className="flex sm:block justify-center">
              <MatchScoreRing score={app.matchScore?.overall || 0} label="Match" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="font-semibold text-lg">{app.job?.title}</h3>
                <span className={`tag ${STATUS_STYLES[app.status]}`}>{app.status}</span>
              </div>

              <p className="text-sm text-ink/70 mb-3">{app.matchScore?.explanationText}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 text-center text-xs">
                <div className="bg-canvas rounded-lg py-2">
                  <div className="font-semibold">{app.matchScore?.breakdown?.skillMatch}%</div>
                  <div className="text-ink/50">Skills</div>
                </div>
                <div className="bg-canvas rounded-lg py-2">
                  <div className="font-semibold">{app.matchScore?.breakdown?.experienceMatch}%</div>
                  <div className="text-ink/50">Experience</div>
                </div>
                <div className="bg-canvas rounded-lg py-2">
                  <div className="font-semibold">{app.matchScore?.breakdown?.educationMatch}%</div>
                  <div className="text-ink/50">Education</div>
                </div>
                {app.matchScore?.breakdown?.semanticFit !== undefined && (
                  <div className="bg-canvas rounded-lg py-2">
                    <div className="font-semibold">{app.matchScore.breakdown.semanticFit}%</div>
                    <div className="text-ink/50">Semantic fit</div>
                  </div>
                )}
                <div className="bg-canvas rounded-lg py-2">
                  <div className="font-semibold">+{app.matchScore?.breakdown?.githubVerificationBoost}</div>
                  <div className="text-ink/50">GitHub boost</div>
                </div>
              </div>

              <StatusTimeline status={app.status} />
              <WhatIfPanel appId={app._id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
