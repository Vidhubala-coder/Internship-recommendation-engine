import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 relative">
      <div className="absolute top-1/4 left-1/3 h-[200px] w-[200px] rounded-full bg-indigo-500/5 blur-[70px] pointer-events-none -z-10"></div>
      
      <div className="w-full max-w-md glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 dark:bg-indigo-400/10 flex items-center justify-center text-indigo-650 dark:text-indigo-455">
            <HelpCircle size={32} />
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-4xl font-extrabold tracking-tight">404</h2>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">Page Not Found</h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
            The page you are looking for does not exist, has been removed, or has had its URL renamed.
          </p>
        </div>

        <Link
          to="/"
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-md text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft size={16} /> Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
