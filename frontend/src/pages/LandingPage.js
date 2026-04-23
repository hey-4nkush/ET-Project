import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ChevronRight, GraduationCap, ShieldCheck } from 'lucide-react';

const roleCards = [
  {
    title: 'Admin',
    subtitle: 'Manage approvals, student records, company access, and placement activity.',
    primaryLabel: 'Admin Login',
    primaryTo: '/login/admin',
    secondaryLabel: 'Secure institute access only',
    icon: ShieldCheck,
    tone: 'bg-white/95 text-slate-900',
    ring: 'ring-white/40',
    accent: 'from-white to-slate-100',
  },
  {
    title: 'Company',
    subtitle: 'Create your recruiter account, publish drives, and shortlist candidates.',
    primaryLabel: 'Company Signup',
    primaryTo: '/signup/company',
    secondaryLabel: 'Already registered? Login',
    secondaryTo: '/login/company',
    icon: Briefcase,
    tone: 'bg-white/95 text-slate-900',
    ring: 'ring-white/40',
    accent: 'from-white to-slate-100',
  },
  {
    title: 'Student',
    subtitle: 'Register to explore drives, manage applications, and track placements.',
    primaryLabel: 'Student Signup',
    primaryTo: '/signup/student',
    secondaryLabel: 'Already registered? Login',
    secondaryTo: '/login/student',
    icon: GraduationCap,
    tone: 'border border-white/10 bg-slate-900/80 text-white',
    ring: 'ring-sky-300/30',
    accent: 'from-sky-400/20 to-blue-500/10',
  },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen overflow-hidden bg-[#0f4fb3] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.25),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.18),_transparent_28%),linear-gradient(135deg,_#1946a4_0%,_#2c68d6_40%,_#2251b7_100%)]" />
      <div className="absolute inset-0 opacity-50">
        <div className="absolute -left-28 top-[-5rem] h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <div className="absolute right-[-4rem] top-16 h-80 w-80 rounded-full bg-sky-200/10 blur-3xl" />
        <div className="absolute bottom-[-6rem] left-[8%] h-80 w-[45rem] rotate-[-8deg] rounded-[999px] border border-white/10 bg-white/5" />
        <div className="absolute bottom-[-7rem] right-[-2rem] h-[26rem] w-[26rem] rounded-full border border-white/10 bg-white/10" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="border-b border-white/10 bg-slate-950/20 backdrop-blur">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-none">Campus Placement</p>
                <p className="mt-1 text-xs text-blue-100/80">Institute Recruitment Portal</p>
              </div>
            </Link>

            <nav className="hidden items-center gap-7 text-sm text-blue-50/90 md:flex">
              <a href="#home" className="transition hover:text-white">Home</a>
              <a href="#portals" className="transition hover:text-white">Portals</a>
              <a href="#about" className="transition hover:text-white">About</a>
              <Link to="/login" className="rounded-full border border-white/20 px-4 py-2 transition hover:bg-white/10">Login</Link>
            </nav>
          </div>
        </header>

        <main id="home" className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-14 lg:px-10">
          <section className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.4em] text-blue-100/80">Placement Cell</p>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Campus Placement Portal
            </h1>
            <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-white/70" />
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-blue-50/90 sm:text-base">
              A single portal for institute admins, recruiting companies, and students to manage the
              complete campus hiring journey with clarity and speed.
            </p>
          </section>

          <section id="portals" className="mt-16 grid gap-6 lg:grid-cols-3">
            {roleCards.map(({ title, subtitle, primaryLabel, primaryTo, secondaryLabel, secondaryTo, icon: Icon, tone, ring, accent }) => (
              <article
                key={title}
                className={`group relative overflow-hidden rounded-[2rem] px-7 py-8 shadow-[0_24px_60px_rgba(15,23,42,0.28)] ring-1 backdrop-blur ${tone} ${ring}`}
              >
                <div className={`absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${accent} opacity-80`} />
                <div className="relative flex h-full flex-col">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-current/10">
                    <Icon className="h-8 w-8" />
                  </div>

                  <h2 className="mt-8 text-3xl font-semibold">{title}</h2>
                  <p className={`mt-4 text-sm leading-7 ${title === 'Student' ? 'text-blue-50/85' : 'text-slate-500'}`}>
                    {subtitle}
                  </p>

                  <div className="mt-8 flex flex-col gap-3">
                    <Link
                      to={primaryTo}
                      className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition duration-200 ${
                        title === 'Student'
                          ? 'bg-white text-slate-900 hover:bg-slate-100'
                          : 'bg-[#235fd3] text-white hover:bg-[#184eb6]'
                      }`}
                    >
                      {primaryLabel}
                    </Link>

                    {secondaryTo ? (
                      <Link
                        to={secondaryTo}
                        className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition ${
                          title === 'Student'
                            ? 'border border-white/20 text-white hover:bg-white/10'
                            : 'border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {secondaryLabel}
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <p className={`text-center text-xs ${title === 'Student' ? 'text-blue-100/80' : 'text-slate-500'}`}>
                        {secondaryLabel}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>

          <section id="about" className="mt-14 grid gap-4 rounded-[2rem] border border-white/15 bg-white/10 p-6 text-sm text-blue-50/90 backdrop-blur md:grid-cols-3">
            <div>
              <p className="text-2xl font-semibold text-white">01</p>
              <p className="mt-2">Admins control platform access, company approvals, and placement oversight.</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">02</p>
              <p className="mt-2">Companies register once and manage drives, applications, and shortlisted students.</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">03</p>
              <p className="mt-2">Students sign up, complete profiles, upload resumes, and apply from one place.</p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default LandingPage;
