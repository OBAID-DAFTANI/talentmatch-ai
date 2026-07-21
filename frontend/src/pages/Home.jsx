import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    title: 'Explainable matching',
    desc: 'Every score comes with a breakdown, not a black box.',
    color: 'bg-brand-500'
  },
  {
    title: 'GitHub verification',
    desc: 'Claimed skills checked against real repository activity.',
    color: 'bg-accent-500'
  },
  {
    title: 'Fairness auditing',
    desc: 'Recruiters see patterns worth a second look, not just a shortlist.',
    color: 'bg-teal-400'
  }
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="relative overflow-hidden">
      {/* Decorative background blobs — purely visual, hidden on very small screens for perf/cleanliness */}
      <div className="blob w-72 h-72 sm:w-96 sm:h-96 bg-brand-400 -top-20 -left-20 hidden sm:block" />
      <div className="blob w-72 h-72 sm:w-96 sm:h-96 bg-accent-400 top-10 -right-24 hidden sm:block" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
        <span className="chip-accent mb-5 sm:mb-6">✦ AI-powered hiring</span>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
          Hiring that <span className="gradient-text">explains itself.</span>
        </h1>

        <p className="text-ink/60 text-base sm:text-lg max-w-xl mx-auto mb-8 sm:mb-10">
          TalentMatch AI scores every application with a transparent breakdown, verifies
          skills against real GitHub activity, and helps candidates close the gap —
          instead of leaving both sides guessing.
        </p>

        {!user && (
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Link to="/register" className="btn-primary w-full sm:w-auto">Get started</Link>
            <Link to="/login" className="btn-secondary w-full sm:w-auto">Log in</Link>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-12 sm:mt-16 text-left">
          {FEATURES.map((f) => (
            <div key={f.title} className="card">
              <div className={`w-8 h-1.5 rounded-full ${f.color} mb-4`} />
              <h3 className="font-semibold mb-1.5">{f.title}</h3>
              <p className="text-sm text-ink/60">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
