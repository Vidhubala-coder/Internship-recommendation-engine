import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { internshipAPI } from '../services/api';
import { Bookmark, MapPin, Briefcase, DollarSign, ChevronRight, Loader } from 'lucide-react';

const SavedInternships = () => {
  const { user, refreshProfile } = useAuth();
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedItems();
  }, [user]);

  const fetchSavedItems = async () => {
    if (user && user.profile) {
      setSavedItems(user.profile.savedInternships || []);
      setLoading(false);
    }
  };

  const handleUnsave = async (id, e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await internshipAPI.unsave(id);
      await refreshProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
          <Bookmark className="text-indigo-500 fill-indigo-500/10" /> Bookmarked Listings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          A collection of saved internships. Apply when ready, or remove bookmarks.
        </p>
      </div>

      {savedItems.length === 0 ? (
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-12 text-center text-slate-500 font-medium">
          No bookmarked internships found. Check out the{' '}
          <Link to="/internships" className="font-bold text-indigo-500 hover:underline">listings page</Link> to save internships!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedItems.map((item) => (
            <div
              key={item._id}
              className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 flex flex-col justify-between space-y-4 hover:shadow-lg transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">{item.title}</h3>
                    <p className="text-sm font-semibold text-slate-400">{item.companyId?.companyName || 'Employer'}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span className="flex items-center gap-1"><MapPin size={14} /> {item.location}</span>
                  <span className="flex items-center gap-1 capitalize"><Briefcase size={14} /> {item.type}</span>
                  <span className="flex items-center gap-1"><DollarSign size={14} /> {item.stipend}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40 flex-wrap gap-4">
                <button
                  onClick={(e) => handleUnsave(item._id, e)}
                  className="text-xs font-bold text-rose-500 hover:underline"
                >
                  Remove Bookmark
                </button>

                <Link
                  to={`/internships/${item._id}`}
                  className="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold text-xs px-4 py-2 rounded-xl transition-all"
                >
                  View Details &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedInternships;
