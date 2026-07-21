import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../api/client';

const FUNNEL_COLORS = { applied: '#7C3AED', shortlisted: '#4CBE97', interview: '#F2BE6B', rejected: '#D9563F', hired: '#1F9D77' };

export default function RecruiterAnalytics() {
  const [overview, setOverview] = useState(null);
  const [bias, setBias] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/analytics/overview'), api.get('/analytics/bias-audit')])
      .then(([overviewRes, biasRes]) => {
        setOverview(overviewRes.data);
        setBias(biasRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20 text-ink/50">Loading analytics...</div>;

  const funnelData = overview
    ? Object.entries(overview.statusFunnel).map(([status, count]) => ({ status, count }))
    : [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 sm:space-y-8">
      <h1 className="text-2xl font-bold">Analytics</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card text-center">
          <div className="text-3xl font-bold text-brand-600">{overview.totalJobs}</div>
          <div className="text-sm text-ink/60 mt-1">Jobs posted</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-brand-600">{overview.totalApplications}</div>
          <div className="text-sm text-ink/60 mt-1">Total applicants</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-brand-600">{overview.averageMatchScore}%</div>
          <div className="text-sm text-ink/60 mt-1">Average match score</div>
        </div>
      </div>

      {/* Hiring funnel */}
      <div className="card">
        <h2 className="font-semibold mb-4">Hiring funnel</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={funnelData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E7E1F5" />
            <XAxis dataKey="status" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {funnelData.map((entry) => (
                <Cell key={entry.status} fill={FUNNEL_COLORS[entry.status] || '#5A69B0'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top skills among applicants */}
      <div className="card">
        <h2 className="font-semibold mb-4">Top skills among applicants</h2>
        <div className="flex flex-wrap gap-2">
          {overview.topSkillsAmongApplicants.map((s) => (
            <span key={s.skill} className="tag bg-brand-50 text-brand-600">
              {s.skill} · {s.count}
            </span>
          ))}
          {overview.topSkillsAmongApplicants.length === 0 && (
            <p className="text-sm text-ink/50">No applicant data yet.</p>
          )}
        </div>
      </div>

      {/* Module 6: Bias & Fairness Audit */}
      <div className="card">
        <h2 className="font-semibold mb-1">Fairness audit</h2>
        <p className="text-sm text-ink/60 mb-4">
          Statistical patterns in shortlisting across candidate groups — a signal for review, not an accusation.
        </p>

        {bias.tierBreakdown?.length > 0 ? (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="text-left text-ink/50 border-b border-border">
                <th className="pb-2">Group</th>
                <th className="pb-2">Applicants</th>
                <th className="pb-2">Avg. match score</th>
                <th className="pb-2">Shortlist rate</th>
                <th className="pb-2">Flag</th>
              </tr>
            </thead>
            <tbody>
              {bias.tierBreakdown.map((row) => (
                <tr key={row.tier} className="border-b border-border last:border-0">
                  <td className="py-2">{row.tier}</td>
                  <td className="py-2">{row.applicantCount}</td>
                  <td className="py-2">{row.averageMatchScore}%</td>
                  <td className="py-2">{row.shortlistRatePercent}%</td>
                  <td className="py-2">
                    {row.flaggedForReview ? (
                      <span className="tag bg-amber-50 text-amber-700">review suggested</span>
                    ) : (
                      <span className="tag bg-teal-50 text-teal-600">normal</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        ) : (
          <p className="text-sm text-ink/50">{bias.message || 'Not enough data yet.'}</p>
        )}
      </div>
    </div>
  );
}
