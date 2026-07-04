import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Bell, LogOut, Briefcase, User as UserIcon, MessageSquare, Menu, X } from 'lucide-react';
import { notificationAPI } from '../services/api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.getAll();
      if (res.data.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.notifications.filter(n => !n.read).length);
      }
    } catch (err) {
      console.warn('Could not load notifications:', err.message);
    }
  };

  const handleNotificationClick = async (id) => {
    try {
      await notificationAPI.markRead(id);
      fetchNotifications();
      setShowNotifications(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      fetchNotifications();
      setShowNotifications(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/50 bg-white/70 backdrop-blur-md dark:border-slate-800/40 dark:bg-[#0B0F19]/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 text-white font-bold text-lg shadow-md shadow-indigo-500/25">
                iA
              </div>
              <span className="bg-gradient-to-r from-indigo-500 to-cyan-500 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                InternAI
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/internships" className="text-slate-600 hover:text-indigo-500 dark:text-slate-300 dark:hover:text-cyan-400 font-medium transition-colors">
              Internships
            </Link>
            
            {user && user.role === 'student' && (
              <>
                <Link to="/recommendations" className="text-slate-600 hover:text-indigo-500 dark:text-slate-300 dark:hover:text-cyan-400 font-medium transition-colors">
                  AI Matches
                </Link>
                <Link to="/chatbot" className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-500 dark:text-slate-300 dark:hover:text-cyan-400 font-medium transition-colors">
                  <MessageSquare size={16} /> AI Coach
                </Link>
              </>
            )}

            {user ? (
              <button
                onClick={() => {
                  if (user.role === 'student') navigate('/dashboard/student');
                  else if (user.role === 'company') navigate('/dashboard/company');
                  else if (user.role === 'admin') navigate('/dashboard/admin');
                }}
                className="bg-indigo-50/80 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all border border-indigo-200/40 dark:border-indigo-800/30"
              >
                Dashboard
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 font-medium px-3 py-2 text-sm transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold text-sm px-4 py-2 rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  Get Started
                </Link>
              </div>
            )}

            {/* Dark Mode and Utility Tools */}
            <div className="flex items-center gap-4 pl-4 border-l border-slate-200 dark:border-slate-800">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {/* Notification Icon */}
              {user && (
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors relative"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 border border-white dark:border-slate-950"></span>
                    )}
                  </button>

                  {/* Notification Dropdown Panel */}
                  {showNotifications && (
                    <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800/80 shadow-2xl p-4 z-50">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-200">Notifications</span>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllRead} className="text-xs text-indigo-500 hover:underline">
                            Mark all read
                          </button>
                        )}
                      </div>
                      
                      <div className="max-h-60 overflow-y-auto pt-2 space-y-2">
                        {notifications.length === 0 ? (
                          <div className="text-center text-xs text-slate-400 dark:text-slate-500 py-6">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n._id}
                              onClick={() => handleNotificationClick(n._id)}
                              className={`p-2.5 rounded-xl cursor-pointer transition-colors text-xs border ${
                                n.read
                                  ? 'bg-transparent border-transparent text-slate-500 dark:text-slate-400'
                                  : 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-100/50 dark:border-indigo-950/40 text-slate-800 dark:text-slate-200 font-medium'
                              }`}
                            >
                              <div className="font-semibold text-xs mb-0.5">{n.title}</div>
                              <div>{n.message}</div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Logout Button */}
              {user && (
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/15 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-[#0B0F19] px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/internships"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Internships
          </Link>
          {user && user.role === 'student' && (
            <>
              <Link
                to="/recommendations"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                AI Matches
              </Link>
              <Link
                to="/chatbot"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                AI Chatbot
              </Link>
            </>
          )}
          {user ? (
            <>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (user.role === 'student') navigate('/dashboard/student');
                  else if (user.role === 'company') navigate('/dashboard/company');
                  else if (user.role === 'admin') navigate('/dashboard/admin');
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-base font-semibold text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-base font-semibold text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold shadow-md"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
