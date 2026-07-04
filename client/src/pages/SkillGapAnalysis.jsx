import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { internshipAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, GraduationCap, ChevronRight, BookOpen, Clock, Lightbulb, CheckCircle, Loader } from 'lucide-react';

const COURSE_RESOURCES_DB = {
  react: { title: "React - The Complete Guide (Hooks, Router, Redux)", provider: "Udemy", duration: "40 hours" },
  'node.js': { title: "Node.js, Express, MongoDB Bootcamp", provider: "Coursera", duration: "35 hours" },
  mongodb: { title: "MongoDB - Complete Developer Guide", provider: "MongoDB University", duration: "12 hours" },
  python: { title: "Python for Data Science and Machine Learning", provider: "EdX", duration: "45 hours" },
  javascript: { title: "JavaScript: The Advanced Concepts", provider: "Udemy", duration: "25 hours" },
  sql: { title: "Complete SQL Database Bootcamp", provider: "Udemy", duration: "18 hours" },
  git: { title: "Git & GitHub Masterclass", provider: "Pluralsight", duration: "6 hours" }
};

const SkillGapAnalysis = () => {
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

  const getGapSummary = () => {
    const missingCounts = {};
    let totalScore = 0;
    
    recommendations.forEach(rec => {
      const missingList = rec.matchDetails?.missingSkills || [];
      missingList.forEach(skill => {
        const normalized = skill.trim().toLowerCase();
        // Capitalize for display
        const displaySkill = normalized.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        missingCounts[displaySkill] = (missingCounts[displaySkill] || 0) + 1;
      });
      totalScore += rec.matchDetails?.score || 0;
    });

    const averageMatch = recommendations.length > 0 ? Math.round(totalScore / recommendations.length) : 0;

    const sortedGaps = Object.entries(missingCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return {
      averageMatch,
      gaps: sortedGaps
    };
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  const { averageMatch, gaps } = getGapSummary();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <TrendingUp className="text-indigo-500" /> Skill Gap Analyzer
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Analyze missing competencies required by matching internships and explore learning roadmaps to bridge the gap.
        </p>
      </div>

      {gaps.length === 0 ? (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500 font-medium">
          No skill gaps detected! Your profile aligns with all matching open listings.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns: Gap list & roadmap */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Aggregate missing skills */}
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Lightbulb className="text-amber-500" size={20} /> Missing Competencies
              </h3>

              <div className="space-y-4">
                {gaps.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50/50 dark:bg-[#111827]/40 border border-slate-200/20 dark:border-slate-800/20 rounded-2xl">
                    <span className="font-semibold text-sm text-slate-850 dark:text-slate-200">{item.name}</span>
                    <span className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/20 px-3 py-1 rounded-full font-bold">
                      Requested by {item.count} matching postings
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Learning Roadmap */}
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
              <h3 className="text-xl font-bold">Recommended Study Roadmap</h3>
              
              <div className="relative border-l border-indigo-200 dark:border-indigo-900/60 pl-6 ml-4 space-y-6">
                {gaps.slice(0, 3).map((item, idx) => {
                  const key = item.name.toLowerCase();
                  const course = COURSE_RESOURCES_DB[key];
                  
                  return (
                    <div key={idx} className="relative text-xs">
                      {/* Circle indicator */}
                      <span className="absolute -left-[31px] top-1.5 h-4.5 w-4.5 rounded-full bg-indigo-600 border-4 border-white dark:border-[#0B0F19]"></span>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-sm text-indigo-500 uppercase tracking-wider">
                            Phase {idx + 1}: Master {item.name}
                          </span>
                        </div>

                        {course ? (
                          <div className="p-4 bg-slate-50 dark:bg-[#111827]/40 border border-slate-200/20 dark:border-slate-800/20 rounded-2xl space-y-3">
                            <div>
                              <p className="font-bold text-slate-850 dark:text-slate-200 text-sm">{course.title}</p>
                              <p className="text-slate-400 dark:text-slate-500">{course.provider}</p>
                            </div>
                            <div className="flex items-center gap-4 text-slate-400 text-[10px] font-semibold">
                              <span className="flex items-center gap-1"><BookOpen size={12} /> Course Resources</span>
                              <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="p-4 bg-slate-50 dark:bg-[#111827]/40 border border-slate-200/20 dark:border-slate-800/20 rounded-2xl">
                            Explore popular documentation guides and video masterclasses for **{item.name}** on YouTube and GitHub.
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Column: Statistics panel */}
          <div className="space-y-6">
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 flex flex-col items-center justify-center text-center gap-4">
              <h4 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Average Match Index</h4>
              
              <div className="relative h-28 w-28 flex items-center justify-center">
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="48" stroke="currentColor" className="text-slate-200 dark:text-slate-850" strokeWidth="6" fill="transparent" />
                  <circle cx="56" cy="56" r="48" stroke="currentColor" className="text-indigo-500" strokeWidth="6" fill="transparent"
                    strokeDasharray={301.6}
                    strokeDashoffset={301.6 - (301.6 * averageMatch) / 100}
                  />
                </svg>
                <span className="text-3xl font-extrabold text-indigo-500">
                  {averageMatch}%
                </span>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 max-w-[200px]">
                Your average compatibility index across matching internships. Master missing competencies to reach 90%+ matching index!
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default SkillGapAnalysis;
