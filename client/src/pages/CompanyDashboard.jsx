import React, { useState, useEffect } from 'react';
import { applicationAPI, internshipAPI } from '../services/api';
import { LayoutDashboard, Users2, Briefcase, Sparkles, Check, X, Eye, FileDown, Loader } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend 
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const CompanyDashboard = () => {
  const [stats, setStats] = useState(null);
  const [postings, setPostings] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [selectedPost, setSelectedPost] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanyData();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      fetchApplicants(selectedPost);
    }
  }, [selectedPost]);

  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      
      // Fetch stats
      const statsRes = await applicationAPI.getCompanyStats();
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }

      // Fetch active listings
      const postRes = await internshipAPI.getMyPostings();
      if (postRes.data.success) {
        setPostings(postRes.data.internships);
        if (postRes.data.internships.length > 0) {
          setSelectedPost(postRes.data.internships[0]._id);
        } else {
          setLoading(false);
        }
      }
    } catch (err) {
      console.warn('Could not load company dashboard:', err.message);
      setLoading(false);
    }
  };

  const fetchApplicants = async (postId) => {
    try {
      const res = await applicationAPI.getApplicants(postId);
      if (res.data.success) {
        setApplicants(res.data.applicants);
      }
    } catch (err) {
      console.warn('Could not load applicants:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const res = await applicationAPI.updateStatus(appId, newStatus);
      if (res.data.success) {
        // Refresh
        fetchApplicants(selectedPost);
        // Refresh stats
        const statsRes = await applicationAPI.getCompanyStats();
        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update candidate status.');
    }
  };

  // Chart config
  const chartData = stats ? {
    labels: ['Applied', 'Reviewing', 'Shortlisted', 'Interview Scheduled', 'Accepted', 'Rejected', 'Selected'],
    datasets: [
      {
        data: [
          stats.statusCounts.applied || 0,
          stats.statusCounts.reviewing || 0,
          stats.statusCounts.shortlisted || 0,
          stats.statusCounts['interview scheduled'] || 0,
          stats.statusCounts.accepted || 0,
          stats.statusCounts.rejected || 0,
          stats.statusCounts.selected || 0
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
  } : null;

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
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
        <Loader className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <LayoutDashboard className="text-indigo-500" /> Employer Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Review candidate pools, compile screening percentages, and manage active internship listings.
        </p>
      </div>

      {postings.length === 0 ? (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500">
          No internship postings created yet. Get started by{' '}
          <Link to="/internship-post" className="font-bold text-indigo-500 hover:underline">creating a posting</Link>!
        </div>
      ) : (
        <>
          {/* Stats counters row */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Summary stats */}
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 grid grid-cols-2 gap-4 md:col-span-2 items-center">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/5 flex items-center justify-center text-indigo-500 shrink-0">
                    <Briefcase size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold">{stats.totalPostings}</p>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Active Listings</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/5 flex items-center justify-center text-cyan-500 shrink-0">
                    <Users2 size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold">{stats.totalApplications}</p>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Candidates</p>
                  </div>
                </div>
              </div>

              {/* Chart container */}
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 flex flex-col items-center justify-center">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Application Pipeline</h4>
                {chartData && (
                  <div className="h-44 w-44">
                    <Doughnut data={chartData} options={chartOptions} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Applicant reviewer section */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-xl font-bold">Candidate Applications Feed</h3>
              
              {/* Select Posting Dropdown */}
              <select
                value={selectedPost}
                onChange={(e) => setSelectedPost(e.target.value)}
                className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                {postings.map(post => (
                  <option key={post._id} value={post._id}>{post.title}</option>
                ))}
              </select>
            </div>

            {applicants.length === 0 ? (
              <div className="text-center text-slate-500 text-xs py-10 font-medium">
                No candidates have applied to this posting yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Candidate</th>
                      <th className="py-3 px-4">Match %</th>
                      <th className="py-3 px-4">Academic CGPA</th>
                      <th className="py-3 px-4">Resume</th>
                      <th className="py-3 px-4">Applied Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((app) => (
                      <tr key={app._id} className="border-b border-slate-100/50 dark:border-slate-800/30 hover:bg-slate-50/40 dark:hover:bg-[#111827]/20 transition-all">
                        <td className="py-3.5 px-4 font-bold text-slate-855 dark:text-slate-200">{app.studentId?.fullName}</td>
                        <td className="py-3.5 px-4 font-extrabold text-indigo-500">
                          <span className="inline-flex items-center gap-1">
                            <Sparkles size={12} /> {app.matchPercentage}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold">{app.studentId?.cgpa ? `${app.studentId.cgpa}/10` : 'N/A'}</td>
                        <td className="py-3.5 px-4 text-slate-400">
                          {app.resumeUrl ? (
                            <a
                              href={`http://localhost:5000${app.resumeUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-500 hover:underline inline-flex items-center gap-1"
                            >
                              <Eye size={14} /> Open PDF
                            </a>
                          ) : (
                            'No resume'
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">{new Date(app.appliedDate).toLocaleDateString()}</td>
                        <td className="py-3.5 px-4 capitalize">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${
                            app.status === 'accepted' ? 'bg-emerald-50 border-emerald-250 text-emerald-500 dark:bg-emerald-950/25 dark:border-emerald-900/30' :
                            app.status === 'selected' ? 'bg-green-50 border-green-250 text-green-500 dark:bg-green-950/25 dark:border-green-900/30' :
                            app.status === 'rejected' ? 'bg-rose-50 border-rose-250 text-rose-500 dark:bg-rose-950/25 dark:border-rose-900/30' :
                            app.status === 'reviewing' ? 'bg-slate-50 border-slate-250 text-slate-500 dark:bg-slate-905/20' :
                            app.status === 'shortlisted' ? 'bg-cyan-50 border-cyan-250 text-cyan-500 dark:bg-cyan-950/25 dark:border-cyan-900/30' :
                            app.status === 'interview scheduled' ? 'bg-amber-50 border-amber-250 text-amber-500 dark:bg-amber-950/25 dark:border-amber-900/30' :
                            'bg-indigo-50 border-indigo-250 text-indigo-500 dark:bg-indigo-950/25 dark:border-indigo-900/30'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className="py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 text-[10px] font-bold text-slate-650 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 cursor-pointer"
                          >
                            <option value="applied">Applied</option>
                            <option value="reviewing">Reviewing</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="interview scheduled">Interview Scheduled</option>
                            <option value="accepted">Accepted</option>
                            <option value="rejected">Rejected</option>
                            <option value="selected">Selected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CompanyDashboard;
