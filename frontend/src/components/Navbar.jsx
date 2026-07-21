import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Simple inline icons — no extra dependency needed for just two glyphs.
function MenuIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  const closeMenu = () => setOpen(false);

  const candidateLinks = [
    { to: '/candidate/jobs', label: 'Browse jobs' },
    { to: '/candidate/applications', label: 'My applications' },
    { to: '/candidate/profile', label: 'Profile' }
  ];
  const recruiterLinks = [
    { to: '/recruiter/jobs', label: 'My jobs' },
    { to: '/recruiter/analytics', label: 'Analytics' }
  ];
  const links = user?.role === 'candidate' ? candidateLinks : recruiterLinks;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between">
        <Link to="/" onClick={closeMenu} className="font-display font-bold text-lg shrink-0">
          <span className="gradient-text">TalentMatch</span>{' '}
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent-500 align-middle mr-1" />
          <span className="text-ink">AI</span>
        </Link>

        {/* Desktop nav — hidden below md, full row at md+ */}
        {user ? (
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-brand-600 transition-colors">{l.label}</Link>
            ))}
            <span className="text-ink/30">|</span>
            <span className="text-ink/70">{user.name}</span>
            <button onClick={handleLogout} className="btn-secondary !py-1.5 !px-4">Log out</button>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="btn-secondary !py-1.5 !px-4">Log in</Link>
            <Link to="/register" className="btn-primary !py-1.5 !px-4">Sign up</Link>
          </div>
        )}

        {/* Mobile: hamburger toggle, always visible below md */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 -mr-2 text-ink/80 hover:text-brand-600 transition-colors"
          aria-label="Toggle menu"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile dropdown panel */}
      {open && (
        <div className="md:hidden border-t border-border bg-surface px-4 sm:px-6 py-4 space-y-1">
          {user ? (
            <>
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={closeMenu}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-brand-50 hover:text-brand-600 transition-colors"
                >
                  {l.label}
                </Link>
              ))}
              <div className="flex items-center justify-between px-3 pt-3 mt-2 border-t border-border">
                <span className="text-sm text-ink/70">{user.name}</span>
                <button onClick={handleLogout} className="btn-secondary !py-1.5 !px-4 text-sm">Log out</button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <Link to="/login" onClick={closeMenu} className="btn-secondary w-full text-center">Log in</Link>
              <Link to="/register" onClick={closeMenu} className="btn-primary w-full text-center">Sign up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
