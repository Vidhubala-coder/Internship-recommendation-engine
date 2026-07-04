import React, { useState, useEffect } from 'react';
import { resumeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FileUp, Sparkles, CheckCircle2, ChevronRight, AlertCircle, RefreshCw, GraduationCap, Briefcase, Award, Loader } from 'lucide-react';

const ResumeUpload = () => {
  const { refreshProfile } = useAuth();

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestAnalysis();
  }, []);

  const fetchLatestAnalysis = async () => {
    try {
      setLoading(true);
      const res = await resumeAPI.getAnalysis();
      if (res.data.success && res.data.resume) {
        setAnalysis(res.data.resume);
      }
    } catch (err) {
      console.warn('Could not load analysis:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setError('');
    setSuccess(false);

    if (selectedFile) {
      const allowedExtensions = /(\.pdf|\.docx|\.doc)$/i;
      if (!allowedExtensions.exec(selectedFile.name)) {
        return setError('Please select a PDF, DOC, or DOCX file only.');
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        return setError('File size must be less than 5MB.');
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please select a file to upload first.');

    try {
      setUploading(true);
      setError('');
      setSuccess(false);

      const formData = new FormData();
      formData.append('resume', file);

      const res = await resumeAPI.upload(formData);
      if (res.data.success) {
        setSuccess(true);
        setAnalysis(res.data.resume);
        setFile(null);
        await refreshProfile(); // Refresh student profile stats
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Resume upload and analysis failed.');
    } finally {
      setUploading(false);
    }
  };

  // Get color depending on ATS Score
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 60) return 'text-indigo-500';
    if (score >= 40) return 'text-amber-500';
    return 'text-rose-500';
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Resume ATS Checker</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Upload your PDF resume to analyze keywords, format density, and grade compatibility indicators.
        </p>
      </div>

      {/* Main Grid: Upload left, Analysis results right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Side: Upload drop area */}
        <div className="space-y-6">
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 space-y-6">
            <h3 className="text-lg font-bold">Upload Resume</h3>

            <form onSubmit={handleUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer transition-all relative">
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="application/pdf"
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="space-y-3 flex flex-col items-center">
                  <div className="h-12 w-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/5 flex items-center justify-center text-indigo-500">
                    <FileUp size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">
                      {file ? file.name : 'Select PDF / Word Resume'}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      Max file size 5MB. PDF, DOC, or DOCX formats only.
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-100/50 dark:bg-rose-950/15 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 text-xs">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-100/50 dark:bg-emerald-950/15 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs">
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                  <span>Resume analyzed! Review score on the right.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !file}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-md text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" /> Analyzing Resume...
                  </>
                ) : (
                  'Analyze Resume'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Analysis Display */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="flex h-[40vh] items-center justify-center">
              <Loader className="animate-spin text-indigo-500" size={32} />
            </div>
          ) : !analysis ? (
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500 font-medium">
              No resume analysis on file. Upload your PDF resume to generate scores.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* ATS Score card */}
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 flex flex-col items-center justify-center gap-3 text-center md:col-span-1">
                <h4 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">ATS Suitability Score</h4>

                <div className="relative h-28 w-28 flex items-center justify-center">
                  <svg className="absolute w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" stroke="currentColor" className="text-slate-200 dark:text-slate-850" strokeWidth="6" fill="transparent" />
                    <circle cx="56" cy="56" r="48" stroke="currentColor" className={getScoreColor(analysis.atsScore)} strokeWidth="6" fill="transparent"
                      strokeDasharray={301.6}
                      strokeDashoffset={301.6 - (301.6 * analysis.atsScore) / 100}
                    />
                  </svg>
                  <span className={`text-3xl font-extrabold ${getScoreColor(analysis.atsScore)}`}>
                    {analysis.atsScore}
                  </span>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 max-w-[150px]">
                  Excellent keyword densities and clear structure headers.
                </div>
              </div>

              {/* Suggestions card */}
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:col-span-2 space-y-4">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-sm">
                  <Sparkles className="text-indigo-500" size={18} /> ATS Enhancement Suggestions
                </h4>

                <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                  {analysis.suggestions?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <ChevronRight size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Extracted Skills and education */}
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Extracted Skills */}
                <div className="space-y-3">
                  <h4 className="font-bold flex items-center gap-1.5 text-sm text-slate-800 dark:text-slate-200">
                    <Award className="text-indigo-500" size={18} /> Extracted Skill sets
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.parsedSkills?.map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-semibold text-slate-600 dark:text-slate-300">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Extracted Education */}
                <div className="space-y-3">
                  <h4 className="font-bold flex items-center gap-1.5 text-sm text-slate-800 dark:text-slate-200">
                    <GraduationCap className="text-indigo-500" size={18} /> Extracted Education
                  </h4>
                  <div className="space-y-2">
                    {analysis.parsedEducation?.map((edu, idx) => (
                      <div key={idx} className="border-l-2 border-indigo-500 pl-3 space-y-0.5 text-xs">
                        <p className="font-bold">{edu.institution}</p>
                        <p className="text-slate-500 dark:text-slate-400">{edu.degree} • {edu.fieldOfStudy} ({edu.gradYear})</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Extracted Experience */}
                {analysis.parsedExperience && analysis.parsedExperience.length > 0 && (
                  <div className="md:col-span-2 space-y-3 pt-4 border-t border-slate-100 dark:border-slate-805">
                    <h4 className="font-bold flex items-center gap-1.5 text-sm text-slate-800 dark:text-slate-200">
                      <Briefcase className="text-indigo-500" size={18} /> Extracted Employment History
                    </h4>

                    <div className="space-y-3">
                      {analysis.parsedExperience.map((exp, idx) => (
                        <div key={idx} className="text-xs space-y-1">
                          <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                            <span>{exp.title} • {exp.company}</span>
                            <span className="text-slate-400 dark:text-slate-500 font-semibold">{exp.duration}</span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-xs">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ResumeUpload;
