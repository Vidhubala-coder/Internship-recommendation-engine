import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { internshipAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Sparkles, MapPin, Briefcase, DollarSign, Award, ChevronRight, Loader, AlertCircle } from 'lucide-react';

const AIRecommendations = () => {
  const { user } = useAuth();
  
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const res = await internshipAPI.getRecommendations();
      if (res.data.success) {
        setRecommendations(res.data.recommendations);
      }
    } catch (err) {
      console.warn('Could not load recommendations:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const studentProfile = user?.profile || {};
  const hasSkills = studentProfile.skills && studentProfile.skills.length > 0;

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
          <Sparkles className="text-indigo-500 fill-indigo-500/10" /> AI Matches
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Opportunities ranked dynamically using TF-IDF term weights and Cosine Similarity mapping.
        </p>
      </div>

      {!hasSkills && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-indigo-50 border border-indigo-100/50 dark:bg-indigo-950/15 dark:border-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-sm">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">No profile skills registered!</span> Head to the{' '}
            <Link to="/resume-upload" className="font-bold underline hover:text-indigo-800">Resume ATS</Link> checker to upload your CV, or update your profile manually in settings to calculate recommendations.
          </div>
        </div>
      )}

      {recommendations.length === 0 ? (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500 font-medium">
          No recommendations found. Provide more technical skills in your profile to trigger matches!
        </div>
      ) : (
        <div className="space-y-6">
          {recommendations.map((item) => (
            <div
              key={item._id}
              className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 hover:shadow-lg transition-all"
            >
              {/* Score indicator column */}
              <div className="flex flex-col items-center justify-center bg-slate-50/50 dark:bg-[#111827]/40 border border-slate-200/20 dark:border-slate-800/20 p-5 rounded-2xl md:w-36 text-center shrink-0">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Match</span>
                <span className="text-4xl font-extrabold text-indigo-500">{item.matchDetails?.score}%</span>
              </div>

              {/* Central Detail column */}
              <div className="flex-1 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">{item.title}</h3>
                      <p className="text-sm font-semibold text-slate-400">{item.company?.companyName || 'Employer'}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <span className="flex items-center gap-1"><MapPin size={14} /> {item.location}</span>
                    <span className="flex items-center gap-1 capitalize"><Briefcase size={14} /> {item.type}</span>
                    <span className="flex items-center gap-1"><DollarSign size={14} /> {item.stipend}</span>
                  </div>
                </div>

                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed line-clamp-2">
                  {item.description}
                </p>

                {/* Match Details reason */}
                {item.matchDetails?.reason && (
                  <div className="p-3 bg-indigo-50/40 border border-indigo-100/30 dark:bg-indigo-950/15 dark:border-indigo-900/20 rounded-xl text-xs text-indigo-600 dark:text-indigo-400 leading-relaxed">
                    <span className="font-bold">Match Justification:</span> {item.matchDetails.reason}
                  </div>
                )}

                {/* Skill badges */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40 flex-wrap gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.skillsRequired?.map((skill, idx) => {
                      const isMissing = item.matchDetails?.missingSkills?.map(s => s.toLowerCase().trim()).includes(skill.toLowerCase().trim());
                      
                      return (
                        <span
                          key={idx}
                          className={`text-[10px] px-2.5 py-0.5 rounded-md font-semibold border ${
                            isMissing
                              ? 'bg-rose-50 border-rose-100/50 text-rose-500 dark:bg-rose-950/10 dark:border-rose-900/20'
                              : 'bg-emerald-50 border-emerald-100/50 text-emerald-600 dark:bg-emerald-950/10 dark:border-emerald-900/20'
                          }`}
                        >
                          {skill} {isMissing ? '✗' : '✓'}
                        </span>
                      );
                    })}
                  </div>

                  <Link
                    to={`/internships/${item._id}`}
                    className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-0.5"
                  >
                    View Details &rarr;
                  </Link>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;
