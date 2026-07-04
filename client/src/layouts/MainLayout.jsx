import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const MainLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#0B0F19] grid-bg transition-colors duration-200">
      <Navbar />
      
      {/* Dynamic Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/50 bg-white/50 backdrop-blur-md dark:border-slate-800/40 dark:bg-[#0B0F19]/50 py-10 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-500 text-white font-bold text-sm">
                  iA
                </div>
                <span className="font-extrabold tracking-wider bg-gradient-to-r from-indigo-500 to-cyan-500 bg-clip-text text-transparent">
                  InternAI
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
                A state-of-the-art AI-powered platform designed to analyze skills, optimize resumes, and match students to the best career opportunities.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><Link to="/internships" className="hover:text-indigo-500">Explore listings</Link></li>
                <li><Link to="/login" className="hover:text-indigo-500">Sign in portal</Link></li>
                <li><Link to="/register" className="hover:text-indigo-500">Register account</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><a href="#" className="hover:text-indigo-500">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-indigo-500">Terms of Use</a></li>
                <li><a href="#" className="hover:text-indigo-500">Help Center</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-200/50 dark:border-slate-800/40 text-center text-xs text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} InternAI. Created as a modern pair programming project.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
