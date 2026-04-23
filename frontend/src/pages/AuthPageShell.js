import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const AuthPageShell = ({ title, subtitle, children, footer }) => {
  return (
    <div className="min-h-screen overflow-hidden bg-[#0f4fb3]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.22),_transparent_28%),linear-gradient(135deg,_#1946a4_0%,_#2c68d6_45%,_#2251b7_100%)]" />
      <div className="absolute inset-0 opacity-50">
        <div className="absolute -left-24 top-8 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
        <div className="absolute bottom-[-5rem] right-[-3rem] h-80 w-80 rounded-full bg-white/10 blur-2xl" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg">
          <div className="mb-6 flex justify-center">
            <Link to="/" className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-white backdrop-blur">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-sm font-semibold">Campus Placement Portal</span>
            </Link>
          </div>

          <div className="rounded-[2rem] border border-white/20 bg-white/95 p-8 shadow-[0_28px_80px_rgba(15,23,42,0.3)] backdrop-blur">
            <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPageShell;
