import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { User, MapPin, Award, Heart, GraduationCap, Briefcase, Globe, AlertCircle, CheckCircle2, Plus, Trash, Loader } from 'lucide-react';

const ProfileSettings = () => {
  const { user, refreshProfile } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Student states
  const [fullName, setFullName] = useState('');
  const [locationName, setLocationName] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [skills, setSkills] = useState('');
  const [interests, setInterests] = useState('');
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [preferredDomain, setPreferredDomain] = useState('');

  // Company states
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (user && user.profile) {
      const p = user.profile;
      if (user.role === 'student') {
        setFullName(p.fullName || '');
        setLocationName(p.location || '');
        setCgpa(p.cgpa || '');
        setSkills(p.skills ? p.skills.join(', ') : '');
        setInterests(p.interests ? p.interests.join(', ') : '');
        setEducation(p.education || []);
        setExperience(p.experience || []);
        setPreferredDomain(p.preferredDomain || '');
      } else if (user.role === 'company') {
        setCompanyName(p.companyName || '');
        setWebsite(p.website || '');
        setLocationName(p.location || '');
        setIndustry(p.industry || '');
        setDescription(p.description || '');
      }
    }
  }, [user]);

  const handleAddEdu = () => {
    setEducation(prev => [...prev, { institution: '', degree: '', fieldOfStudy: '', gradYear: '' }]);
  };

  const handleRemoveEdu = (index) => {
    setEducation(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleEduChange = (index, field, value) => {
    setEducation(prev => prev.map((edu, idx) => (idx === index ? { ...edu, [field]: value } : edu)));
  };

  const handleAddExp = () => {
    setExperience(prev => [...prev, { title: '', company: '', duration: '', description: '' }]);
  };

  const handleRemoveExp = (index) => {
    setExperience(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleExpChange = (index, field, value) => {
    setExperience(prev => prev.map((exp, idx) => (idx === index ? { ...exp, [field]: value } : exp)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      let res;
      if (user.role === 'student') {
        const payload = {
          fullName,
          location: locationName,
          cgpa: parseFloat(cgpa) || 0.0,
          skills: skills.split(',').map(s => s.trim()).filter(s => s !== ''),
          interests: interests.split(',').map(i => i.trim()).filter(i => i !== ''),
          education,
          experience,
          preferredDomain
        };
        res = await userAPI.updateStudent(payload);
      } else if (user.role === 'company') {
        const payload = {
          companyName,
          website,
          location: locationName,
          industry,
          description
        };
        res = await userAPI.updateCompany(payload);
      }

      if (res.data.success) {
        setSuccess(true);
        await refreshProfile();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Profile save failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Profile Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Keep your information up to date to ensure accurate AI matching.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-100/50 dark:bg-rose-950/15 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 text-xs">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-100/50 dark:bg-emerald-950/15 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          <span>Profile changes saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Core Profile Card */}
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <User size={20} className="text-indigo-500" /> Account Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {user.role === 'student' ? (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">CGPA (0.0 - 10.0)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Preferred Domain</label>
                  <input
                    type="text"
                    value={preferredDomain}
                    onChange={(e) => setPreferredDomain(e.target.value)}
                    placeholder="e.g. Web Development, AI, Data Science"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company Name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Website URL</label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Location (City, State)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><MapPin size={16} /></span>
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                  required
                />
              </div>
            </div>

            {user.role === 'company' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Industry vertical</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                />
              </div>
            )}
          </div>

          {user.role === 'company' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
              />
            </div>
          )}
        </div>

        {/* Student-only Advanced Subforms (Skills, Education, Experience) */}
        {user.role === 'student' && (
          <>
            {/* Skills & Interests card */}
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Award size={20} className="text-indigo-500" /> Skills & Interests
              </h3>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Technical Skills (Comma separated)</label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="React, Javascript, Node.js, Python..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Domain Interests (Comma separated)</label>
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="Software Engineering, Artificial Intelligence, Product Design..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-205 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Education array subform */}
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <GraduationCap size={20} className="text-indigo-500" /> Education History
                </h3>
                <button
                  type="button"
                  onClick={handleAddEdu}
                  className="flex items-center gap-1 text-xs text-indigo-500 hover:underline font-bold"
                >
                  <Plus size={16} /> Add Education
                </button>
              </div>

              <div className="space-y-6">
                {education.map((edu, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/50 dark:bg-[#111827]/40 border border-slate-200/20 dark:border-slate-800/20 rounded-2xl space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveEdu(idx)}
                      className="absolute top-4 right-4 text-rose-500 hover:text-rose-600 transition-colors"
                    >
                      <Trash size={16} />
                    </button>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Institution / School</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => handleEduChange(idx, 'institution', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Degree (e.g. B.Tech / B.Sc.)</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => handleEduChange(idx, 'degree', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Field of Study</label>
                        <input
                          type="text"
                          value={edu.fieldOfStudy}
                          onChange={(e) => handleEduChange(idx, 'fieldOfStudy', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Graduation Year</label>
                        <input
                          type="text"
                          value={edu.gradYear}
                          onChange={(e) => handleEduChange(idx, 'gradYear', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                          required
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Experience array subform */}
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Briefcase size={20} className="text-indigo-500" /> Work Experience
                </h3>
                <button
                  type="button"
                  onClick={handleAddExp}
                  className="flex items-center gap-1 text-xs text-indigo-500 hover:underline font-bold"
                >
                  <Plus size={16} /> Add Experience
                </button>
              </div>

              <div className="space-y-6">
                {experience.map((exp, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/50 dark:bg-[#111827]/40 border border-slate-200/20 dark:border-slate-800/20 rounded-2xl space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveExp(idx)}
                      className="absolute top-4 right-4 text-rose-500 hover:text-rose-600 transition-colors"
                    >
                      <Trash size={16} />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Job Title</label>
                        <input
                          type="text"
                          value={exp.title}
                          onChange={(e) => handleExpChange(idx, 'title', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Company Name</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => handleExpChange(idx, 'company', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Duration (e.g. 6 Months)</label>
                        <input
                          type="text"
                          value={exp.duration}
                          onChange={(e) => handleExpChange(idx, 'duration', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                          required
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Responsibilities / Work Summary</label>
                        <textarea
                          value={exp.description}
                          onChange={(e) => handleExpChange(idx, 'description', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/60 dark:bg-[#0B0F19]/60 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader size={18} className="animate-spin" /> : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
};

export default ProfileSettings;
