import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { internshipAPI } from '../services/api';
import { PlusCircle, Briefcase, MapPin, Award, DollarSign, Calendar, GraduationCap, ArrowRight, Loader, AlertCircle } from 'lucide-react';

const CompanyInternshipForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [locationName, setLocationName] = useState('');
  const [type, setType] = useState('remote');
  const [duration, setDuration] = useState('3 Months');
  const [stipend, setStipend] = useState('Unpaid');
  const [cgpaCutoff, setCgpaCutoff] = useState('0.0');

  useEffect(() => {
    if (isEdit) {
      fetchListing();
    }
  }, [id]);

  const fetchListing = async () => {
    try {
      setLoading(true);
      const res = await internshipAPI.getById(id);
      if (res.data.success) {
        const post = res.data.internship;
        setTitle(post.title || '');
        setDescription(post.description || '');
        setSkillsRequired(post.skillsRequired ? post.skillsRequired.join(', ') : '');
        setLocationName(post.location || '');
        setType(post.type || 'remote');
        setDuration(post.duration || '3 Months');
        setStipend(post.stipend || 'Unpaid');
        setCgpaCutoff(post.cgpaCutoff || '0.0');
      }
    } catch (err) {
      setError('Failed to fetch listing data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      title,
      description,
      skillsRequired,
      location: locationName,
      type,
      duration,
      stipend,
      cgpaCutoff: parseFloat(cgpaCutoff) || 0.0
    };

    try {
      let res;
      if (isEdit) {
        res = await internshipAPI.update(id, payload);
      } else {
        res = await internshipAPI.create(payload);
      }

      if (res.data.success) {
        navigate('/company-listings');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Posting submission failed.');
    } finally {
      setSubmitting(false);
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
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <PlusCircle className="text-indigo-500" /> {isEdit ? 'Edit Internship Listing' : 'Post Internship Listing'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Specify core skill requirements, academic thresholds, and job descriptions to matching candidates.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-100/50 dark:bg-rose-950/15 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 text-xs">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Internship Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Frontend Engineering Intern"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-800 dark:text-slate-100"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Required Skills (Comma separated) *</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><Award size={16} /></span>
            <input
              type="text"
              value={skillsRequired}
              onChange={(e) => setSkillsRequired(e.target.value)}
              placeholder="React, Javascript, CSS, HTML..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-800 dark:text-slate-100"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Work Model *</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><Briefcase size={16} /></span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-500 dark:text-slate-300"
              >
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="on-site">On-Site</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Stipend *</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><DollarSign size={16} /></span>
              <input
                type="text"
                value={stipend}
                onChange={(e) => setStipend(e.target.value)}
                placeholder="e.g. $1000/Month or Unpaid"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-850 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Location (City, State or Remote) *</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><MapPin size={16} /></span>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g. New York, NY"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-850 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Duration *</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><Calendar size={16} /></span>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 3 Months"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-850 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">CGPA Cutoff Requirement (0.0 to disable)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><GraduationCap size={16} /></span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={cgpaCutoff}
                onChange={(e) => setCgpaCutoff(e.target.value)}
                placeholder="e.g. 7.5"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-850 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Internship Description *</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Outline daily duties, project scope, and learning opportunities..."
            rows={6}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-850 dark:text-slate-100"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {submitting ? <Loader size={18} className="animate-spin" /> : (
            <>
              {isEdit ? 'Update Listing' : 'Publish Listing'} <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default CompanyInternshipForm;
