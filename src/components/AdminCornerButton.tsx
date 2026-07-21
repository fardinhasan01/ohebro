import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';

const AdminCornerButton: React.FC = () => {
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <Link
      to="/admin/login"
      className="fixed right-4 top-4 z-50 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/85 px-4 py-2 text-[10px] font-black uppercase tracking-[0.28em] text-white shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-slate-900 sm:right-8 sm:top-6"
      aria-label="Open admin panel"
      title="Open admin panel"
    >
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-premium-500/20 text-premium-300">
        <LockKeyhole className="h-3.5 w-3.5" />
      </span>
      Admin
    </Link>
  );
};

export default AdminCornerButton;
