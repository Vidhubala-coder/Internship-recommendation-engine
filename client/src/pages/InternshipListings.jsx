import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { internshipAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Briefcase, DollarSign, Sparkles, Filter, SlidersHorizontal } from 'lucide-react';

const InternshipListings = () => {
  const { user } = useAuth();
  
  const [internships, setInternships] = useState([]);
  const [recommendationMap, setRecommendationMap] = useState({});
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [stipend, setStipend] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async (appliedFilters = {}) => {
    try {
      setLoading(true);
      const res = await internshipAPI.getAll(appliedFilters);
      if (res.data.success) {
        setInternships(res.data.internships);
      }

      // If user is a student, fetch their recommendations to get the match percentage maps
      if (user && user.role === 'student') {
        const recRes = await internshipAPI.getRecommendations();
        if (recRes.data.success) {
          const map = {};
          recRes.data.recommendations.forEach(rec => {
            map[rec._id] = rec.matchDetails?.score || 0;
          });
          setRecommendationMap(map);
        }
      }
    } catch (err) {
      console.warn('Could not load listings:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchListings({ keyword, location, type, stipend });
  };

  const handleClearFilters = () => {
    setKeyword('');
    setLocation('');
    setType('');
    setStipend('');
    fetchListings({});
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Explore Opportunities</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Discover open internships posted by verified companies, graded instantly by our AI matching engine.
        </p>
      </div>

      {/* Advanced Search Form */}
      <form onSubmit={handleSearch} className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-4 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search titles, skills..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
          />
        </div>

        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <MapPin size={18} />
          </span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, state..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm text-slate-500 dark:text-slate-300"
          >
            <option value="">All Types</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="on-site">On-Site</option>
          </select>

          <select
            value={stipend}
            onChange={(e) => setStipend(e.target.value)}
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm text-slate-500 dark:text-slate-300"
          >
            <option value="">Stipend</option>
            <option value="paid">Paid Only</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl shadow-md text-sm transition-all"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs transition-all font-semibold"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Listings Grid */}
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
        </div>
      ) : internships.length === 0 ? (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500 dark:text-slate-400 font-medium">
          No matching listings found. Try clearing filters or altering search keywords.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {internships.map((item) => {
            const hasScore = recommendationMap[item._id] !== undefined;
            const matchScore = recommendationMap[item._id];

            return (
              <div
                key={item._id}
                className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 flex flex-col justify-between space-y-4 hover:shadow-lg transition-all"
              >
                <div className="space-y-3">
                  {/* Top Line */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{item.title}</h3>
                      <p className="text-sm font-semibold text-slate-400">{item.companyId?.companyName || 'Employer'}</p>
                    </div>

                    {/* AI Score Badge */}
                    {user && user.role === 'student' && hasScore && (
                      <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100/30 dark:border-indigo-900/30 shrink-0 font-extrabold text-xs">
                        <Sparkles size={12} />
                        <span>{matchScore}% Match</span>
                      </div>
                    )}
                  </div>

                  {/* Attributes */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} /> {item.location}
                    </span>
                    <span className="flex items-center gap-1 capitalize">
                      <Briefcase size={14} /> {item.type}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign size={14} /> {item.stipend}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Footer details line */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40">
                  <div className="flex flex-wrap gap-1.5">
                    {item.skillsRequired?.slice(0, 3).map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded-md font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                    {item.skillsRequired?.length > 3 && (
                      <span className="text-xs text-slate-400 self-center">
                        +{item.skillsRequired.length - 3} more
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/internships/${item._id}`}
                    className="bg-indigo-50/80 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold text-xs px-4 py-2 rounded-xl transition-all border border-indigo-200/20"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InternshipListings;
