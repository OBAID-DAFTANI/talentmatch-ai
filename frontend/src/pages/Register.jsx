import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate', companyName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await register(form);
      navigate(data.role === 'recruiter' ? '/recruiter/jobs' : '/candidate/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 sm:mt-16 px-4 sm:px-6">
      <h1 className="text-2xl font-bold mb-1">Create your account</h1>
      <p className="text-ink/60 mb-8">Join TalentMatch AI as a candidate or recruiter</p>

      <form onSubmit={handleSubmit} className="card space-y-4">
        {error && (
          <div className="bg-coral-50 text-coral-600 text-sm rounded-lg px-4 py-2.5">{error}</div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'candidate' })}
            className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${
              form.role === 'candidate' ? 'border-brand-600 bg-brand-50 text-brand-600' : 'border-border'
            }`}
          >
            I'm a candidate
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'recruiter' })}
            className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${
              form.role === 'recruiter' ? 'border-brand-600 bg-brand-50 text-brand-600' : 'border-border'
            }`}
          >
            I'm a recruiter
          </button>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1.5">Full name</label>
          <input name="name" required className="input-field" value={form.name} onChange={handleChange} />
        </div>

        {form.role === 'recruiter' && (
          <div>
            <label className="text-sm font-medium block mb-1.5">Company name</label>
            <input
              name="companyName"
              className="input-field"
              value={form.companyName}
              onChange={handleChange}
            />
          </div>
        )}

        <div>
          <label className="text-sm font-medium block mb-1.5">Email</label>
          <input
            type="email"
            name="email"
            required
            className="input-field"
            value={form.email}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1.5">Password</label>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            className="input-field"
            value={form.password}
            onChange={handleChange}
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="text-center text-sm text-ink/60 mt-6">
        Already have an account? <Link to="/login" className="text-brand-600 font-medium">Log in</Link>
      </p>
    </div>
  );
}
