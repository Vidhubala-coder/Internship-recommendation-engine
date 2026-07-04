import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, BrainCircuit, Users2, Building2, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-24 py-12 md:py-20 overflow-x-hidden">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 relative">
        {/* Glow Spheres */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[350px] w-[350px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-[80px] pointer-events-none -z-10"></div>
        <div className="absolute top-1/3 left-1/4 h-[250px] w-[250px] rounded-full bg-cyan-500/5 blur-[60px] pointer-events-none -z-10"></div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50/80 border border-indigo-100/50 dark:bg-indigo-950/20 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles size={14} className="animate-pulse" /> AI-Powered Career Matching
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1] glow-text-indigo">
          Discover Internships Scored by{' '}
          <span className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-cyan-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-cyan-400 dark:to-emerald-400">
            Advanced AI
          </span>
        </h1>

        <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto font-medium">
          Upload your resume, find your immediate technical skill gaps, and let our cosine similarity engine rank open opportunities matching your education and interests.
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-4">
          {user ? (
            <Link
              to={user.role === 'student' ? '/dashboard/student' : user.role === 'company' ? '/dashboard/company' : '/dashboard/admin'}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 text-base"
            >
              Go to Dashboard <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 text-base"
              >
                Sign Up as Student <ArrowRight size={18} />
              </Link>
              <Link
                to="/register?role=company"
                className="glass-panel text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-800 font-semibold px-8 py-3.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/40 hover:scale-[1.02] active:scale-[0.98] transition-all text-base"
              >
                For Employers
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center relative overflow-hidden">
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-500">98%</p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Matching Accuracy</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-500">5k+</p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Students Hired</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-500">500+</p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Partner Companies</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-500">1.2s</p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">AI Scoring Time</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Features Crafted for Modern Hiring</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Combining Natural Language Processing and Mongoose schemas to deliver a seamless job board experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-6 space-y-4 hover:scale-[1.01] transition-all">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/5 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <BrainCircuit size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">TF-IDF Similarity Search</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              We process skills, description text, and interest keywords using Term Frequency-Inverse Document Frequency and Cosine Similarity to calculate candidate eligibility.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-6 space-y-4 hover:scale-[1.01] transition-all">
            <div className="h-12 w-12 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/5 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">ATS Resume Checker</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Our resume parser reads uploaded PDF text, extracts technical terms, checks formatting densities, and gives constructive suggestions to pass HR screening portals.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-6 space-y-4 hover:scale-[1.01] transition-all">
            <div className="h-12 w-12 rounded-xl bg-rose-500/10 dark:bg-rose-500/5 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Sparkles size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">AI Career Coach Chatbot</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Have questions about how to improve your projects, structure your skills, or prepare for interviews? Speak with our built-in chatbot powered by Gemini API.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight">What Users Say</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-6 space-y-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm italic">
              "The resume analyzer was a game changer. I added a couple of keys missing from my profile and got recommended for a Web developer position at Google Careers the next day. Applied and got selected!"
            </p>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                AS
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Alice Smith</p>
                <p className="text-xs text-slate-400">CS Student at NYU</p>
              </div>
            </div>
          </div>

          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-6 space-y-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm italic">
              "Postings on typical job boards get flooded with thousands of random CVs. InternAI scores every single application instantly based on skills, saving us dozens of hours of manual resume sorting."
            </p>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                MB
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Marcus Brody</p>
                <p className="text-xs text-slate-400">Lead Recruiter at Microsoft</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
