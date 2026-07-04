import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Sparkles, 
  FileUp, 
  TrendingUp, 
  Bookmark, 
  User, 
  MessageSquare, 
  PlusCircle, 
  ListCollapse, 
  Settings, 
  LogOut,
  HelpCircle
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'student':
        return [
          { name: 'Dashboard', path: '/dashboard/student', icon: <LayoutDashboard size={20} /> },
          { name: 'AI Matches', path: '/recommendations', icon: <Sparkles size={20} /> },
          { name: 'Resume ATS', path: '/resume-upload', icon: <FileUp size={20} /> },
          { name: 'Skill Analyzer', path: '/skill-gap', icon: <TrendingUp size={20} /> },
          { name: 'Career Quiz', path: '/personality-quiz', icon: <HelpCircle size={20} /> },
          { name: 'Saved items', path: '/saved-internships', icon: <Bookmark size={20} /> },
          { name: 'AI Chat Coach', path: '/chatbot', icon: <MessageSquare size={20} /> },
          { name: 'Profile Settings', path: '/profile', icon: <User size={20} /> },
        ];
      case 'company':
        return [
          { name: 'Dashboard Stats', path: '/dashboard/company', icon: <LayoutDashboard size={20} /> },
          { name: 'Post Internship', path: '/internship-post', icon: <PlusCircle size={20} /> },
          { name: 'Active Postings', path: '/company-listings', icon: <ListCollapse size={20} /> },
          { name: 'Profile settings', path: '/profile', icon: <Settings size={20} /> },
        ];
      case 'admin':
        return [
          { name: 'System Analytics', path: '/dashboard/admin', icon: <LayoutDashboard size={20} /> },
          { name: 'My Profile', path: '/profile', icon: <User size={20} /> },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  const activeStyle = "flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 dark:from-indigo-600 dark:to-indigo-700 text-white font-semibold shadow-md shadow-indigo-500/10 transition-all scale-[1.01]";
  const inactiveStyle = "flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-200 font-medium transition-all";

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col h-[calc(100vh-4rem)] sticky top-16 border-r border-slate-200/50 bg-white/50 backdrop-blur-md dark:border-slate-800/40 dark:bg-[#0B0F19]/50 p-4 justify-between">
      <div className="space-y-1">
        <div className="px-4 py-2 mb-4">
          <span className="text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Navigation Menu
          </span>
        </div>
        
        {navLinks.map((link, idx) => (
          <NavLink
            key={idx}
            to={link.path}
            className={({ isActive }) => (isActive ? activeStyle : inactiveStyle)}
          >
            {link.icon}
            <span>{link.name}</span>
          </NavLink>
        ))}
      </div>

      {/* Profile info footer on Sidebar */}
      <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/40">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-200/20 dark:border-slate-800/20">
          <div className="h-9 w-9 rounded-lg bg-indigo-500/10 dark:bg-indigo-400/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
              {user?.email || 'Guest User'}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 capitalize">
              {user?.role || 'Guest'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
