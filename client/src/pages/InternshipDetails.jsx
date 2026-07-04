import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { internshipAPI, applicationAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Calendar, 
  Sparkles, 
  GraduationCap, 
  Bookmark, 
  Loader, 
  CheckCircle,
  HelpCircle,
  TrendingUp
} from 'lucide-react';

// Dictionary of interview questions by skill
const INTERVIEW_QUESTIONS_DB = {
  react: [
    "What are React Hooks? Explain the difference between useEffect and dependency arrays.",
    "Explain the concept of virtual DOM and how React optimizes rendering.",
    "How do you manage global state in a React application?"
  ],
  javascript: [
    "Explain closure in JavaScript and provide a coding example.",
    "What is the difference between synchronous and asynchronous code execution?",
    "Explain promises, async/await patterns, and error handling."
  ],
  'node.js': [
    "Explain how the event loop works in Node.js.",
    "What is Express middleware? How do you write a custom routing logger?",
    "How does Node handle multi-threading or parallel processing?"
  ],
  mongodb: [
    "What is the difference between SQL and NoSQL? When is MongoDB preferred?",
    "Explain indexing in MongoDB. How does it improve find query times?",
    "What are mongoose schemas and virtual parameters?"
  ],
  python: [
    "Explain list comprehensions and generators in Python.",
    "What is the difference between list and tuple data types?",
    "Explain pandas dataframes and how you clean dataset cells."
  ],
  css: [
    "What is flexbox vs grid? When do you choose grid layouts?",
    "Explain responsive media queries and custom property variables.",
    "What is tailwind utility-first styling and how does it compile?"
  ]
};

const InternshipDetails = () => {
  const { id } = useParams();
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [matchScore, setMatchScore] = useState(null);
  const [missingSkills, setMissingSkills] = useState([]);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [avgCulture, setAvgCulture] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewCultureRating, setReviewCultureRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewExperience, setReviewExperience] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  
  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchCompanyReviews = async (companyId) => {
    try {
      const res = await reviewAPI.getByCompany(companyId);
      if (res.data.success) {
        setReviews(res.data.reviews);
        setAvgRating(res.data.avgRating);
        setAvgCulture(res.data.avgCulture);
      }
    } catch (err) {
      console.warn('Could not load company reviews:', err.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return setReviewError('Please write a review comment.');
    setReviewError('');
    setReviewSuccess(false);
    setSubmittingReview(true);

    try {
      const res = await reviewAPI.create(internship.companyId._id, {
        rating: reviewRating,
        workCultureRating: reviewCultureRating,
        comment: reviewComment,
        experienceShare: reviewExperience
      });

      if (res.data.success) {
        setReviewComment('');
        setReviewExperience('');
        setReviewRating(5);
        setReviewCultureRating(5);
        setReviewSuccess(true);
        // Refresh reviews list
        fetchCompanyReviews(internship.companyId._id);
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await internshipAPI.getById(id);
      if (res.data.success) {
        setInternship(res.data.internship);
        
        // Fetch reviews
        if (res.data.internship.companyId) {
          fetchCompanyReviews(res.data.internship.companyId._id || res.data.internship.companyId);
        }

        // Check if student applied
        if (user && user.role === 'student') {
          // Check saved status
          const savedIds = (user.profile?.savedInternships || []).map(item => item._id || item);
          setBookmarked(savedIds.includes(res.data.internship._id));

          // Check application status
          const appRes = await applicationAPI.getStudentApplications();
          if (appRes.data.success) {
            const hasApplied = appRes.data.applications.some(
              app => app.internshipId._id === res.data.internship._id
            );
            setApplied(hasApplied);
          }

          // Fetch match percentage
          const recRes = await internshipAPI.getRecommendations();
          if (recRes.data.success) {
            const matchingRec = recRes.data.recommendations.find(
              rec => rec._id === res.data.internship._id
            );
            if (matchingRec) {
              setMatchScore(matchingRec.matchDetails?.score);
              setMissingSkills(matchingRec.matchDetails?.missingSkills || []);
            }
          }
        }
      }
    } catch (err) {
      console.warn('Could not load details:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!user) {
      return navigate('/login');
    }

    try {
      setApplying(true);
      const res = await applicationAPI.apply(internship._id);
      if (res.data.success) {
        setApplied(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Application submission failed.');
    } finally {
      setApplying(false);
    }
  };

  const handleSaveToggle = async () => {
    if (!user) {
      return navigate('/login');
    }

    try {
      if (bookmarked) {
        await internshipAPI.unsave(internship._id);
        setBookmarked(false);
      } else {
        await internshipAPI.save(internship._id);
        setBookmarked(true);
      }
      await refreshProfile();
    } catch (err) {
      console.error(err);
    }
  };

  // Compile Tailored Interview Questions
  const getTailoredQuestions = () => {
    if (!internship) return [];
    
    const questions = [];
    const required = (internship.skillsRequired || []).map(s => s.toLowerCase().trim());
    
    required.forEach(skill => {
      if (INTERVIEW_QUESTIONS_DB[skill]) {
        // Grab one random question from database
        const qList = INTERVIEW_QUESTIONS_DB[skill];
        questions.push({
          skill: skill.toUpperCase(),
          text: qList[Math.floor(Math.random() * qList.length)]
        });
      }
    });

    // Fallback standard questions if no direct technical matches
    if (questions.length === 0) {
      questions.push({
        skill: "GENERAL DEVELOPMENT",
        text: "Tell me about a challenging technical project you built and how you resolved its bugs."
      });
      questions.push({
        skill: "COLLABORATION",
        text: "How do you coordinate with team members when integrating database models?"
      });
    }

    return questions;
  };

  // Success Prediction calculation
  const getSuccessPrediction = () => {
    if (!user || user.role !== 'student' || !internship) return null;
    
    const cgpaVal = parseFloat(user.profile?.cgpa || 0);
    const cutoff = parseFloat(internship.cgpaCutoff || 0);
    
    if (cutoff > 0 && cgpaVal < cutoff) {
      return { level: 'Low Probability', color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200/40', text: 'You do not meet the CGPA cutoff requirement for this role.' };
    }

    if (matchScore >= 80) {
      return { level: 'High Probability', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/40', text: 'Your skill match score is exceptional and you meet academic requirements.' };
    } else if (matchScore >= 50) {
      return { level: 'Medium Probability', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200/40', text: 'You possess many required skills. Upskilling in missing technologies will strengthen selection.' };
    } else {
      return { level: 'Low Probability', color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200/40', text: 'Consider reviewing the required skills to match eligibility markers.' };
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  if (!internship) {
    return (
      <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500 font-bold">
        Internship posting not found.
      </div>
    );
  }

  const interviewQuestions = getTailoredQuestions();
  const successPrediction = getSuccessPrediction();

  return (
    <div className="space-y-8">
      {/* Top Banner layout */}
      <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold tracking-tight">{internship.title}</h1>
            <p className="text-slate-500 dark:text-slate-400 font-semibold text-base">
              {internship.companyId?.companyName} • {internship.companyId?.industry}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><MapPin size={16} /> {internship.location}</span>
            <span className="flex items-center gap-1.5 capitalize"><Briefcase size={16} /> {internship.type}</span>
            <span className="flex items-center gap-1.5"><DollarSign size={16} /> {internship.stipend}</span>
            <span className="flex items-center gap-1.5"><Calendar size={16} /> {internship.duration}</span>
            {internship.cgpaCutoff > 0 && (
              <span className="flex items-center gap-1.5 text-indigo-500">
                <GraduationCap size={16} /> Min CGPA: {internship.cgpaCutoff}
              </span>
            )}
          </div>
        </div>

        {/* Buttons Action bar */}
        {(!user || user.role === 'student') && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleSaveToggle}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                bookmarked
                  ? 'bg-rose-50 border-rose-200 text-rose-500 dark:bg-rose-950/20 dark:border-rose-900/30'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-600'
              }`}
              title={bookmarked ? 'Remove Bookmark' : 'Bookmark Opportunity'}
            >
              <Bookmark size={20} fill={bookmarked ? "currentColor" : "none"} />
            </button>

            {applied ? (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-500 dark:bg-emerald-950/20 dark:border-emerald-900/30 px-6 py-3.5 rounded-xl font-bold text-sm">
                <CheckCircle size={18} /> Applied
              </div>
            ) : (
              <button
                onClick={handleApply}
                disabled={applying}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-8 py-3.5 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {applying ? <Loader size={16} className="animate-spin" /> : 'Apply Now'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Descriptions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-bold">Job Description</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                {internship.description}
              </p>
            </div>

            <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800/40">
              <h3 className="text-xl font-bold">Required Tech Skills</h3>
              <div className="flex flex-wrap gap-2">
                {internship.skillsRequired?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-lg font-semibold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* About Company */}
            <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800/40">
              <h3 className="text-xl font-bold">About the Recruiter</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                {internship.companyId?.description || 'No business description provided by employer.'}
              </p>
              {internship.companyId?.website && (
                <a
                  href={internship.companyId.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-xs text-indigo-500 font-bold hover:underline"
                >
                  Visit Website &rarr;
                </a>
              )}
            </div>
          </div>

          {/* Reviews and work culture panel */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/40 pb-4">
              <div>
                <h3 className="text-xl font-bold">Reviews & Ratings</h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs">Student shared experiences and ratings on work culture.</p>
              </div>
              
              {reviews.length > 0 && (
                <div className="flex gap-4 text-center">
                  <div className="bg-slate-50 dark:bg-slate-900/40 px-3 py-2 rounded-xl border border-slate-150 dark:border-slate-800">
                    <p className="text-sm font-extrabold text-indigo-500">{avgRating} / 5</p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Overall</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/40 px-3 py-2 rounded-xl border border-slate-150 dark:border-slate-800">
                    <p className="text-sm font-extrabold text-cyan-500">{avgCulture} / 5</p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Culture</p>
                  </div>
                </div>
              )}
            </div>

            {/* List reviews */}
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {reviews.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">No student reviews posted yet. Be the first to share your experience!</p>
              ) : (
                reviews.map((r, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/50 dark:bg-[#111827]/30 border border-slate-200/20 dark:border-slate-800/20 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/5 text-indigo-500 font-bold flex items-center justify-center text-xs">
                          {r.studentId?.fullName?.charAt(0).toUpperCase() || 'S'}
                        </div>
                        <span className="font-bold text-xs">{r.studentId?.fullName || 'Anonymous student'}</span>
                      </div>
                      <div className="flex gap-2 text-[10px] font-bold">
                        <span className="text-indigo-500">Overall: ⭐ {r.rating}</span>
                        <span className="text-cyan-500">Culture: ⭐ {r.workCultureRating}</span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-slate-705 dark:text-slate-300 leading-relaxed font-semibold italic">"{r.comment}"</p>
                    {r.experienceShare && (
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed pt-1 border-t border-slate-100/50 dark:border-slate-800/30">
                        <strong>Internship Experience:</strong> {r.experienceShare}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Write a review (Student only) */}
            {user && user.role === 'student' && (
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800/40 space-y-4">
                <h4 className="font-bold text-sm">Write a Review</h4>
                
                {reviewError && (
                  <p className="text-xs text-rose-500">{reviewError}</p>
                )}
                {reviewSuccess && (
                  <p className="text-xs text-emerald-500">Review submitted successfully!</p>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Overall Rating (1-5)</label>
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs font-bold"
                      >
                        <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value="4">⭐⭐⭐⭐ (4/5)</option>
                        <option value="3">⭐⭐⭐ (3/5)</option>
                        <option value="2">⭐⭐ (2/5)</option>
                        <option value="1">⭐ (1/5)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Work Culture Rating (1-5)</label>
                      <select
                        value={reviewCultureRating}
                        onChange={(e) => setReviewCultureRating(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs font-bold"
                      >
                        <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value="4">⭐⭐⭐⭐ (4/5)</option>
                        <option value="3">⭐⭐⭐ (3/5)</option>
                        <option value="2">⭐⭐ (2/5)</option>
                        <option value="1">⭐ (1/5)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Review Comment</label>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={2}
                      placeholder="Excellent company culture, great mentorship programs..."
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Share Your Experience (Optional)</label>
                    <textarea
                      value={reviewExperience}
                      onChange={(e) => setReviewExperience(e.target.value)}
                      rows={3}
                      placeholder="During my 6 month internship, I worked closely with senior architects building modern dashboard modules using React and MongoDB..."
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl shadow text-xs cursor-pointer disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting Review...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: AI Analytics (Predictions & Interview Questions) */}
        <div className="space-y-8">
          
          {/* Match Score Indicator (Student) */}
          {user && user.role === 'student' && matchScore !== null && (
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="text-indigo-500" size={20} />
                <h4 className="font-bold text-slate-800 dark:text-slate-200">AI Compatibility Analysis</h4>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xl font-extrabold shadow-md">
                  {matchScore}%
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Calculated based on skill match ratio and CGPA cutoffs.
                </div>
              </div>

              {/* Missing skills check */}
              {missingSkills.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Missing Skills Needed:</p>
                  <div className="flex flex-wrap gap-1">
                    {missingSkills.map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-100/50 px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Success Prediction Gauge */}
              {successPrediction && (
                <div className={`p-4 rounded-2xl border text-xs space-y-1 mt-4 ${successPrediction.color}`}>
                  <div className="flex items-center gap-1.5 font-bold">
                    <TrendingUp size={16} /> Success Prediction: {successPrediction.level}
                  </div>
                  <p className="leading-relaxed opacity-90">{successPrediction.text}</p>
                </div>
              )}
            </div>
          )}

          {/* AI Tailored Interview Questions */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="text-cyan-500" size={20} />
              <h4 className="font-bold text-slate-800 dark:text-slate-200">Tailored Interview Guide</h4>
            </div>
            
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Practice these questions customized for the required tech stack of this posting:
            </p>

            <div className="space-y-3 pt-2">
              {interviewQuestions.map((q, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-[#111827]/40 border border-slate-200/20 dark:border-slate-800/20 p-3 rounded-xl space-y-1 text-xs">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 tracking-wider block">
                    {q.skill}
                  </span>
                  <p className="font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                    {q.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default InternshipDetails;
