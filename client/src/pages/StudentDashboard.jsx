import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { internshipAPI, applicationAPI } from '../services/api';
import { Doughnut } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { 
  Sparkles, 
  Bookmark, 
  Briefcase, 
  FileCheck, 
  UserCheck, 
  ChevronRight, 
  AlertTriangle 
} from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

const StudentDashboard = () => {
  const { user } = useAuth();
  
  const [recommendations, setRecommendations] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    applied: 0,
    reviewing: 0,
    shortlisted: 0,
    'interview scheduled': 0,
    accepted: 0,
    rejected: 0,
    selected: 0
  });

  const studentProfile = user?.profile || {};
  const skillsCount = studentProfile.skills?.length || 0;
  const completionPercent = studentProfile.profileCompletion || 0;

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch recommendations
      const recRes = await internshipAPI.getRecommendations();
      if (recRes.data.success) {
        setRecommendations(recRes.data.recommendations.slice(0, 3));
      }

      // Fetch applications
      const appRes = await applicationAPI.getStudentApplications();
      if (appRes.data.success) {
        const appList = appRes.data.applications;
        setApplications(appList);

        // Compile stats
        const counts = { 
          applied: 0, 
          reviewing: 0, 
          shortlisted: 0, 
          'interview scheduled': 0, 
          accepted: 0, 
          rejected: 0, 
          selected: 0 
        };
        appList.forEach(app => {
          counts[app.status] = (counts[app.status] || 0) + 1;
        });
        setStats(counts);
      }
    } catch (err) {
      console.warn('Dashboard fetch failed:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Chart configs
  const chartData = {
    labels: ['Applied', 'Reviewing', 'Shortlisted', 'Interview Scheduled', 'Accepted', 'Rejected', 'Selected'],
    datasets: [
      {
        data: [
          stats.applied || 0,
          stats.reviewing || 0,
          stats.shortlisted || 0,
          stats['interview scheduled'] || 0,
          stats.accepted || 0,
          stats.rejected || 0,
          stats.selected || 0
        ],
        backgroundColor: [
          'rgba(99, 102, 241, 0.7)',
          'rgba(148, 163, 184, 0.7)',
          'rgba(6, 182, 212, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(34, 197, 94, 0.7)',
          'rgba(244, 63, 94, 0.7)',
          'rgba(16, 185, 129, 0.7)'
        ],
        borderColor: [
          'rgb(99, 102, 241)',
          'rgb(148, 163, 184)',
          'rgb(6, 182, 212)',
          'rgb(245, 158, 11)',
          'rgb(34, 197, 94)',
          'rgb(244, 63, 94)',
          'rgb(16, 185, 129)'
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: document.documentElement.classList.contains('dark') ? '#F3F4F6' : '#1F2937',
          font: { size: 11, family: 'Inter' }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative glass-panel rounded-3xl p-6 md:p-8 overflow-hidden border border-slate-200/50 dark:border-slate-800/40">
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-2xl"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight">Welcome, {studentProfile.fullName || 'Candidate'}!</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md">
              Your profile is currently scored and compiled. Let's see your matched listings below.
            </p>
          </div>
          
          {/* Profile Completion Card */}
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-[#111827]/50 border border-slate-200/20 dark:border-slate-800/20 p-4 rounded-2xl shrink-0">
            <div className="relative h-14 w-14 flex items-center justify-center shrink-0">
              <svg className="absolute w-full h-full transform -rotate-90">
                <circle cx="28" cy="28" r="24" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="4" fill="transparent" />
                <circle cx="28" cy="28" r="24" stroke="currentColor" className="text-indigo-500" strokeWidth="4" fill="transparent"
                  strokeDasharray={150.7}
                  strokeDashoffset={150.7 - (150.7 * completionPercent) / 100}
                />
              </svg>
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">{completionPercent}%</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Profile Completion</p>
              {completionPercent < 100 ? (
                <Link to="/profile" className="text-xs text-indigo-500 font-bold hover:underline flex items-center gap-0.5">
                  Complete profile <ChevronRight size={14} />
                </Link>
              ) : (
                <span className="text-xs text-emerald-500 font-bold flex items-center gap-1">
                  <UserCheck size={14} /> Profile Perfect
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Check Warnings */}
      {skillsCount === 0 && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-100/50 dark:bg-amber-950/15 dark:border-amber-900/30 text-amber-700 dark:text-amber-400 text-sm">
          <AlertTriangle size={20} className="shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Resume or Skills Missing!</span> Upload your resume inside the{' '}
            <Link to="/resume-upload" className="font-bold underline hover:text-amber-800">Resume ATS</Link> portal to extract your skill portfolio and generate recommendations.
          </div>
        </div>
      )}

      {/* Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/5 flex items-center justify-center text-indigo-500">
            <Sparkles size={22} />
          </div>
          <div>
            <p className="text-2xl font-extrabold">{recommendations.length > 0 ? 'High' : 'N/A'}</p>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">AI Match Priority</p>
          </div>
        </div>

        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/5 flex items-center justify-center text-cyan-500">
            <Briefcase size={22} />
          </div>
          <div>
            <p className="text-2xl font-extrabold">{applications.length}</p>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Applied</p>
          </div>
        </div>

        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-rose-500/10 dark:bg-rose-500/5 flex items-center justify-center text-rose-500">
            <Bookmark size={22} />
          </div>
          <div>
            <p className="text-2xl font-extrabold">{studentProfile.savedInternships?.length || 0}</p>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Bookmarked</p>
          </div>
        </div>

        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/5 flex items-center justify-center text-emerald-500">
            <FileCheck size={22} />
          </div>
          <div>
            <p className="text-2xl font-extrabold">{studentProfile.cgpa ? `${studentProfile.cgpa}/10` : 'N/A'}</p>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Your CGPA</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Charts & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Recommendations Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Recommended for You</h3>
            <Link to="/recommendations" className="text-xs text-indigo-500 hover:underline flex items-center font-bold">
              View all <ChevronRight size={14} />
            </Link>
          </div>

          <div className="space-y-4">
            {recommendations.length === 0 ? (
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                No recommended listings found. Fill your profile skills or upload a resume to start matching!
              </div>
            ) : (
              recommendations.map((item) => (
                <div key={item._id} className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 space-y-4 relative overflow-hidden transition-all hover:scale-[1.005]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-base text-slate-800 dark:text-slate-200">{item.title}</h4>
                      <p className="text-xs text-slate-400">{item.company?.companyName || 'Employer'} • {item.location} ({item.type})</p>
                    </div>

                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100/30 dark:border-indigo-900/30 shrink-0">
                      <Sparkles size={12} />
                      <span className="text-[11px] font-extrabold">{item.matchDetails?.score}% Match</span>
                    </div>
                  </div>

                  <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/40">
                    <div className="flex flex-wrap gap-1.5">
                      {item.skillsRequired?.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-medium">
                          {skill}
                        </span>
                      ))}
                      {item.skillsRequired?.length > 3 && (
                        <span className="text-[10px] text-slate-400 self-center">+{item.skillsRequired.length - 3} more</span>
                      )}
                    </div>

                    <Link to={`/internships/${item._id}`} className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-0.5">
                      Details <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Charts panel */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Application Analytics</h3>
          
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-6 flex flex-col items-center justify-center relative min-h-[300px]">
            {applications.length === 0 ? (
              <div className="text-center text-xs text-slate-500 dark:text-slate-400 py-10">
                Submit an application to view status logs here.
              </div>
            ) : (
              <div className="w-full">
                <Doughnut data={chartData} options={chartOptions} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
