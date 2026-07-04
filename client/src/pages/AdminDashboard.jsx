import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { Bar, Doughnut, Pie } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement 
} from 'chart.js';
import { Landmark, Users2, Building2, Briefcase, FileCheck, Sparkles, Loader, Trash2, Check, X, MessageSquare, AlertTriangle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('analytics');

  // Management lists
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [internshipsList, setInternshipsList] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Action status indicators
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (activeTab === 'users' || activeTab === 'students' || activeTab === 'companies') {
      fetchUsers();
    } else if (activeTab === 'internships') {
      fetchInternships();
    } else if (activeTab === 'reviews') {
      fetchReviews();
    }
  }, [activeTab]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getAnalytics();
      if (res.data.success) {
        setAnalytics(res.data.analytics);
      }
    } catch (err) {
      console.warn('Could not load analytics:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getUsers();
      if (res.data.success) {
        setStudents(res.data.students);
        setCompanies(res.data.companies);
      }
    } catch (err) {
      console.warn('Failed to load user directories:', err.message);
    }
  };

  const fetchInternships = async () => {
    try {
      const res = await adminAPI.getInternships();
      if (res.data.success) {
        setInternshipsList(res.data.internships);
      }
    } catch (err) {
      console.warn('Failed to load internships database:', err.message);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await adminAPI.getReviews();
      if (res.data.success) {
        setReviews(res.data.reviews);
      }
    } catch (err) {
      console.warn('Failed to load reviews database:', err.message);
    }
  };

  const handleToggleApproval = async (companyId) => {
    setActionId(companyId);
    try {
      const res = await adminAPI.toggleApproval(companyId);
      if (res.data.success) {
        await fetchUsers();
        await fetchAnalytics(); // Update count if status is affected
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle company approval status.');
    } finally {
      setActionId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('WARNING: Are you sure you want to delete this user account? This action will permanently remove all associated profile details, applications, and listings, and cannot be undone.')) {
      return;
    }
    setActionId(userId);
    try {
      const res = await adminAPI.deleteUser(userId);
      if (res.data.success) {
        await fetchUsers();
        await fetchAnalytics();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user account.');
    } finally {
      setActionId(null);
    }
  };

  const handleDeleteInternship = async (internshipId) => {
    if (!window.confirm('Are you sure you want to delete this internship posting? This will remove all student applications sent to it.')) {
      return;
    }
    setActionId(internshipId);
    try {
      const res = await adminAPI.deleteInternship(internshipId);
      if (res.data.success) {
        await fetchInternships();
        await fetchAnalytics();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete internship listing.');
    } finally {
      setActionId(null);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review comment?')) {
      return;
    }
    setActionId(reviewId);
    try {
      const res = await adminAPI.deleteReview(reviewId);
      if (res.data.success) {
        await fetchReviews();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete review.');
    } finally {
      setActionId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500">
        Could not compile system analytics database.
      </div>
    );
  }

  const { summary, demandedSkills, internshipTypes, studentCGPA, applicationStatus } = analytics;

  // Chart 1: Demanded Skills Bar Chart
  const skillsChartData = {
    labels: demandedSkills.map(s => s.name),
    datasets: [
      {
        label: 'Postings Count',
        data: demandedSkills.map(s => s.count),
        backgroundColor: 'rgba(99, 102, 241, 0.75)', // Indigo
        borderColor: 'rgb(99, 102, 241)',
        borderWidth: 1,
        borderRadius: 8
      }
    ]
  };

  const skillsChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  };

  // Chart 2: CGPA distribution Doughnut
  const cgpaChartData = {
    labels: ['Outstanding (9.0+)', 'Good (7.5-8.9)', 'Average (6.0-7.4)', 'Below Avg (<6.0)'],
    datasets: [
      {
        data: [
          studentCGPA.excellent,
          studentCGPA.good,
          studentCGPA.average,
          studentCGPA.belowAverage
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.7)',
          'rgba(6, 182, 212, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(244, 63, 94, 0.7)'
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(6, 182, 212)',
          'rgb(245, 158, 11)',
          'rgb(244, 63, 94)'
        ],
        borderWidth: 1
      }
    ]
  };

  // Chart 3: Internship types Pie
  const typesChartData = {
    labels: ['Remote', 'Hybrid', 'On-Site'],
    datasets: [
      {
        data: [
          internshipTypes.remote,
          internshipTypes.hybrid,
          internshipTypes['on-site']
        ],
        backgroundColor: [
          'rgba(99, 102, 241, 0.7)',
          'rgba(6, 182, 212, 0.7)',
          'rgba(244, 63, 94, 0.7)'
        ],
        borderColor: [
          'rgb(99, 102, 241)',
          'rgb(6, 182, 212)',
          'rgb(244, 63, 94)'
        ],
        borderWidth: 1
      }
    ]
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Landmark className="text-indigo-500" /> Admin Control Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            System-wide application parameters, demands analytics, and user metrics logs.
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {['analytics', 'students', 'companies', 'internships', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider cursor-pointer ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'analytics' && (
        <>
          {/* Counters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/5 flex items-center justify-center text-indigo-500">
                <Users2 size={22} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{summary.students}</p>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Registered Students</p>
              </div>
            </div>

            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/5 flex items-center justify-center text-cyan-500">
                <Building2 size={22} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{summary.companies}</p>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Active Companies</p>
              </div>
            </div>

            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-rose-500/10 dark:bg-rose-500/5 flex items-center justify-center text-rose-500">
                <Briefcase size={22} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{summary.internships}</p>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Listings</p>
              </div>
            </div>

            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/5 flex items-center justify-center text-emerald-500">
                <FileCheck size={22} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{summary.applications}</p>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Applications Sent</p>
              </div>
            </div>
          </div>

          {/* Main Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Demanded Skills Bar Chart */}
            <div className="lg:col-span-2 glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Sparkles size={18} className="text-indigo-500" /> Demanded Tech Skills Index
              </h3>
              <div className="pt-2">
                {demandedSkills.length === 0 ? (
                  <div className="text-center text-xs text-slate-500 py-10">No active listings to aggregate.</div>
                ) : (
                  <Bar data={skillsChartData} options={skillsChartOptions} />
                )}
              </div>
            </div>

            {/* Right Column: CGPA grades Doughnut */}
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
              <h3 className="text-base font-bold">Student CGPA Distributions</h3>
              <div className="flex justify-center py-4">
                <div className="h-44 w-44">
                  <Doughnut data={cgpaChartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
                </div>
              </div>
              <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <div className="flex justify-between"><span>Outstanding (&ge;9.0)</span> <span className="font-bold text-emerald-500">{studentCGPA.excellent}</span></div>
                <div className="flex justify-between"><span>Good (7.5-8.9)</span> <span className="font-bold text-cyan-500">{studentCGPA.good}</span></div>
                <div className="flex justify-between"><span>Average (6.0-7.4)</span> <span className="font-bold text-amber-500">{studentCGPA.average}</span></div>
                <div className="flex justify-between"><span>Below Average (&lt;6.0)</span> <span className="font-bold text-rose-500">{studentCGPA.belowAverage}</span></div>
              </div>
            </div>

            {/* Third Chart Row: Internship work-types Pie */}
            <div className="lg:col-span-3 glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-1 space-y-3">
                <h3 className="text-lg font-bold">Internship Models</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Comparison of Work Model distributions across all active postings. Remoteness indicators are utilized as compatibility markers for student preferences.
                </p>
              </div>

              <div className="md:col-span-2 flex justify-center py-4">
                <div className="h-44 w-44">
                  <Pie data={typesChartData} options={{ responsive: true, plugins: { legend: { position: 'right', labels: { color: '#F3F4F6' } } } }} />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'students' && (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 overflow-hidden">
          <h3 className="text-lg font-bold mb-4">Students Management</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">CGPA</th>
                  <th className="py-3 px-4">Verified</th>
                  <th className="py-3 px-4">Registered On</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-6 text-center text-slate-400">No registered students found.</td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student._id} className="border-b border-slate-100 dark:border-slate-800/40 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all">
                      <td className="py-3.5 px-4 font-bold">{student.fullName}</td>
                      <td className="py-3.5 px-4 text-slate-400">{student.userId?.email || 'N/A'}</td>
                      <td className="py-3.5 px-4 font-semibold text-indigo-500">{student.cgpa || '0.0'}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          student.userId?.isVerified 
                            ? 'bg-emerald-500/10 text-emerald-500' 
                            : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {student.userId?.isVerified ? 'VERIFIED' : 'PENDING'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {student.userId?.createdAt ? new Date(student.userId.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteUser(student.userId?._id)}
                          disabled={actionId === student.userId?._id}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 transition-all cursor-pointer disabled:opacity-50"
                          title="Delete Student User"
                        >
                          {actionId === student.userId?._id ? <Loader size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'companies' && (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 overflow-hidden">
          <h3 className="text-lg font-bold mb-4">Companies Management</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Company Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Website</th>
                  <th className="py-3 px-4">Approval Status</th>
                  <th className="py-3 px-4">Registered On</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-6 text-center text-slate-400">No company profiles registered.</td>
                  </tr>
                ) : (
                  companies.map((company) => (
                    <tr key={company._id} className="border-b border-slate-100 dark:border-slate-800/40 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all">
                      <td className="py-3.5 px-4 font-bold">{company.companyName}</td>
                      <td className="py-3.5 px-4 text-slate-400">{company.userId?.email || 'N/A'}</td>
                      <td className="py-3.5 px-4">
                        {company.website ? (
                          <a href={company.website} target="_blank" rel="noreferrer" className="text-indigo-500 hover:underline">
                            {company.website}
                          </a>
                        ) : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          company.isApproved 
                            ? 'bg-emerald-500/10 text-emerald-500' 
                            : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {company.isApproved ? 'APPROVED' : 'PENDING APPROVAL'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {company.userId?.createdAt ? new Date(company.userId.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleApproval(company._id)}
                          disabled={actionId === company._id}
                          className={`p-2 rounded-lg transition-all cursor-pointer ${
                            company.isApproved
                              ? 'bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-950/20 dark:text-amber-400'
                              : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400'
                          }`}
                          title={company.isApproved ? 'Disapprove Recruiter' : 'Approve Recruiter'}
                        >
                          {actionId === company._id ? (
                            <Loader size={14} className="animate-spin" />
                          ) : company.isApproved ? (
                            <X size={14} />
                          ) : (
                            <Check size={14} />
                          )}
                        </button>
                        
                        <button
                          onClick={() => handleDeleteUser(company.userId?._id)}
                          disabled={actionId === company.userId?._id}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 transition-all cursor-pointer disabled:opacity-50"
                          title="Delete Company User"
                        >
                          {actionId === company.userId?._id ? <Loader size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'internships' && (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 overflow-hidden">
          <h3 className="text-lg font-bold mb-4">Internships Postings Management</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Role Title</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Stipend</th>
                  <th className="py-3 px-4">Posted On</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {internshipsList.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-6 text-center text-slate-400">No active internships listings.</td>
                  </tr>
                ) : (
                  internshipsList.map((listing) => (
                    <tr key={listing._id} className="border-b border-slate-100 dark:border-slate-800/40 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all">
                      <td className="py-3.5 px-4 font-bold">{listing.title}</td>
                      <td className="py-3.5 px-4 text-indigo-500 font-semibold">{listing.companyId?.companyName || 'N/A'}</td>
                      <td className="py-3.5 px-4 text-slate-400">{listing.location || 'Remote'}</td>
                      <td className="py-3.5 px-4 font-semibold uppercase">{listing.type}</td>
                      <td className="py-3.5 px-4 text-slate-300">{listing.stipend || 'Unpaid'}</td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {listing.createdAt ? new Date(listing.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteInternship(listing._id)}
                          disabled={actionId === listing._id}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 transition-all cursor-pointer disabled:opacity-50"
                          title="Delete Internship Post"
                        >
                          {actionId === listing._id ? <Loader size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 overflow-hidden">
          <h3 className="text-lg font-bold mb-4">Reviews & Culture Management</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Overall</th>
                  <th className="py-3 px-4">Culture</th>
                  <th className="py-3 px-4">Comment</th>
                  <th className="py-3 px-4">Posted On</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-6 text-center text-slate-400">No review logs available.</td>
                  </tr>
                ) : (
                  reviews.map((r) => (
                    <tr key={r._id} className="border-b border-slate-100 dark:border-slate-800/40 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all">
                      <td className="py-3.5 px-4 font-bold">{r.studentId?.fullName || 'Anonymous'}</td>
                      <td className="py-3.5 px-4 font-semibold text-indigo-500">{r.companyId?.companyName || 'N/A'}</td>
                      <td className="py-3.5 px-4 font-bold text-amber-500">⭐ {r.rating} / 5</td>
                      <td className="py-3.5 px-4 font-bold text-cyan-500">⭐ {r.workCultureRating} / 5</td>
                      <td className="py-3.5 px-4 text-slate-300 max-w-[150px] truncate" title={r.comment}>{r.comment}</td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteReview(r._id)}
                          disabled={actionId === r._id}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 transition-all cursor-pointer disabled:opacity-50"
                          title="Delete Review Comment"
                        >
                          {actionId === r._id ? <Loader size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
