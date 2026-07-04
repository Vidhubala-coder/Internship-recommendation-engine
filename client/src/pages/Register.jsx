import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { Mail, Lock, User, MapPin, Building2, Globe, Laptop, AlertCircle, ArrowRight, Loader } from 'lucide-react';

const Register = () => {
  const { registerStudent, registerCompany, verifyEmailOTP, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Selected tab: student or company
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [locationName, setLocationName] = useState('');
  
  // Company specific fields
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');

  const [error, setError] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationMessage, setVerificationMessage] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'company') {
      setRole('company');
    } else {
      setRole('student');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password || (role === 'student' && !fullName) || (role === 'company' && !companyName) || !locationName) {
      return setError('Please fill in all required fields.');
    }

    if (password.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }

    let result;
    if (role === 'student') {
      result = await registerStudent(fullName, email, password, locationName);
    } else {
      result = await registerCompany(companyName, email, password, locationName, website, industry);
    }

    if (result && result.success) {
      if (result.isVerified === false) {
        setVerifyEmail(result.email);
        setVerificationMessage('Account created! Please verify your email.');
      } else {
        navigate(role === 'student' ? '/dashboard/student' : '/dashboard/company');
      }
    } else {
      setError(result?.message || 'Registration failed. Please try again.');
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setVerificationMessage('');
    setVerifying(true);

    try {
      const res = await verifyEmailOTP(verifyEmail, otp);
      if (res && res.success) {
        navigate(res.role === 'student' ? '/dashboard/student' : '/dashboard/company');
      } else {
        setError(res?.message || 'Verification failed. Please check the code.');
      }
    } catch (err) {
      setError('An error occurred during verification.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setVerificationMessage('');
    setResending(true);
    try {
      const res = await authAPI.resendOTP(verifyEmail);
      if (res.data.success) {
        setVerificationMessage(res.data.message || 'OTP resent successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  if (verifyEmail) {
    return (
      <div className="min-h-[90vh] flex items-center justify-center px-4 py-8 relative">
        <div className="absolute top-1/4 left-1/3 h-[250px] w-[250px] rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none -z-10"></div>
        
        <div className="w-full max-w-md glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight">Verify Email</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              We've simulated sending a 6-digit OTP code to <span className="font-semibold text-slate-800 dark:text-slate-200">{verifyEmail}</span>.
            </p>
            <div className="p-2.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-250/20 rounded-xl text-xs text-amber-600 dark:text-amber-400 mt-2">
              💡 <strong>Developer Note:</strong> Check the backend server console log output for the OTP code.
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-100/50 dark:bg-rose-950/15 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {verificationMessage && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-100/50 dark:bg-emerald-950/15 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm">
              <span>{verificationMessage}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Verification Code (6 Digits)
              </label>
              <input
                type="text"
                maxLength="6"
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-center tracking-[0.5em] text-lg font-bold text-slate-800 dark:text-slate-100 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold py-3.5 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {verifying ? <Loader size={18} className="animate-spin" /> : 'Verify Code'}
            </button>
          </form>

          <div className="flex justify-between items-center text-xs pt-2">
            <button
              type="button"
              onClick={() => setVerifyEmail('')}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              &larr; Back to register
            </button>
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={resending}
              className="text-indigo-500 hover:underline font-semibold disabled:opacity-50"
            >
              {resending ? 'Resending...' : 'Resend Code'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-8 relative">
      <div className="absolute top-1/4 left-1/3 h-[250px] w-[250px] rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none -z-10"></div>
      
      <div className="w-full max-w-lg glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">Create Account</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Join InternAI to accelerate your hiring or job matching pipeline
          </p>
        </div>

        {/* Role Tabs Toggle */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
          <button
            onClick={() => setRole('student')}
            className={`py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              role === 'student'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Student Sign Up
          </button>
          <button
            onClick={() => setRole('company')}
            className={`py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              role === 'company'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Employer Sign Up
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-100/50 dark:bg-rose-950/15 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Universal field 1: Full name or Company name */}
          {role === 'student' ? (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Full Name *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Company Name *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Building2 size={18} />
                </span>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Corp"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>
          )}

          {/* Universal field 2: Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Email Address *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                required
              />
            </div>
          </div>

          {/* Universal field 3: Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Password (Min 6 Characters) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock size={18} />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                required
              />
            </div>
          </div>

          {/* Universal field 4: Location */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Location (City, State) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <MapPin size={18} />
              </span>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g. New York, NY"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                required
              />
            </div>
          </div>

          {/* Company only parameters */}
          {role === 'company' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Website URL
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Globe size={16} />
                  </span>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-sm text-slate-800 dark:text-slate-100 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Industry vertical
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Laptop size={16} />
                  </span>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. Software / Tech"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-sm text-slate-800 dark:text-slate-100 transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold py-3.5 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader size={18} className="animate-spin" />
            ) : (
              <>
                Register Account <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/40 text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-500 font-semibold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
