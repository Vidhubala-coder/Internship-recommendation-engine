import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { internshipAPI } from '../services/api';
import { Briefcase, Edit, Trash2, MapPin, DollarSign, Calendar, PlusCircle, Loader } from 'lucide-react';

const CompanyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const res = await internshipAPI.getMyPostings();
      if (res.data.success) {
        setListings(res.data.internships);
      }
    } catch (err) {
      console.warn('Could not load company listings:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await internshipAPI.delete(id);
      if (res.data.success) {
        fetchListings();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Delete operation failed.');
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Briefcase className="text-indigo-500" /> Active Postings
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            View, edit, or delete active internship opportunities published by your organization.
          </p>
        </div>

        <Link
          to="/internship-post"
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0"
        >
          <PlusCircle size={16} /> Post Internship
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500 font-medium">
          No internship postings found. Get started by creating your first listing!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listings.map((item) => (
            <div
              key={item._id}
              className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 flex flex-col justify-between space-y-4 hover:shadow-lg transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-850 dark:text-slate-200 line-clamp-1">{item.title}</h3>
                    <span className={`inline-block px-2 py-0.5 rounded-full font-bold text-[9px] border ${
                      item.status === 'open' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-500 dark:bg-emerald-950/20 dark:border-emerald-900/30' 
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}>
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span className="flex items-center gap-1.5"><MapPin size={14} /> {item.location}</span>
                  <span className="flex items-center gap-1.5 capitalize"><Briefcase size={14} /> {item.type}</span>
                  <span className="flex items-center gap-1.5"><DollarSign size={14} /> {item.stipend}</span>
                  <span className="flex items-center gap-1.5"><Calendar size={14} /> {item.duration}</span>
                </div>

                <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40 flex-wrap gap-4">
                <div className="flex flex-wrap gap-1.5">
                  {item.skillsRequired?.slice(0, 3).map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-2 py-0.5 rounded-md font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Link
                    to={`/internship-edit/${item._id}`}
                    className="p-2 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 rounded-xl transition-colors border border-indigo-200/20"
                    title="Edit listing details"
                  >
                    <Edit size={16} />
                  </Link>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors border border-rose-250/20"
                    title="Delete listing"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompanyListings;
