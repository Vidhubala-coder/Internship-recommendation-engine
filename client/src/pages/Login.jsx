import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { Mail, Lock, AlertCircle, ArrowRight, Loader } from 'lucide-react';

const Login = () => {
  const { login, verifyEmailOTP, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationMessage, setVerificationMessage] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  // Forgot password states
  const [forgotMode, setForgotMode] = useState(''); // '', 'forgot', 'reset'
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loadingForgot, setLoadingForgot] = useState(false);

  // Redirect target after login
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setVerificationMessage('');

    if (!email || !password) {
      return setError('Please enter both email and password.');
    }

    const result = await login(email, password);
    if (result && result.success) {
      navigate(from, { replace: true });
    } else if (result && result.isVerified === false) {
      setVerifyEmail(result.email);
      setVerificationMessage(result.message || 'Please verify your account.');
    } else {
      setError(result?.message || 'Authentication failed. Please verify credentials.');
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
        navigate('/');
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

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setVerificationMessage('');
    setLoadingForgot(true);

    try {
      const res = await authAPI.forgotPassword(forgotEmail);
      if (res.data.success) {
        setForgotMode('reset');
        setVerificationMessage(res.data.message || 'Verification code sent to your email.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request password reset code.');
    } finally {
      setLoadingForgot(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setVerificationMessage('');
    setLoadingForgot(true);

    try {
      const res = await authAPI.resetPassword(forgotEmail, forgotOtp, newPassword);
      if (res.data.success) {
        setForgotMode('');
        setVerificationMessage(res.data.message || 'Password reset successful. Please login now.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoadingForgot(false);
    }
  };

  if (verifyEmail) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 relative">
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
                Verification Code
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
              &larr; Back to sign in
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

  if (forgotMode === 'forgot') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 relative">
        <div className="absolute top-1/4 left-1/3 h-[250px] w-[250px] rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none -z-10"></div>
        
        <div className="w-full max-w-md glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight">Forgot Password</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Enter your email address and we'll simulate sending you a password reset code.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-100/50 dark:bg-rose-950/15 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingForgot}
              className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold py-3.5 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loadingForgot ? <Loader size={18} className="animate-spin" /> : 'Request Reset Code'}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setForgotMode('')}
              className="text-xs text-slate-400 hover:text-slate-650 hover:underline dark:hover:text-slate-200"
            >
              &larr; Back to sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (forgotMode === 'reset') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 relative">
        <div className="absolute top-1/4 left-1/3 h-[250px] w-[250px] rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none -z-10"></div>
        
        <div className="w-full max-w-md glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight">Enter Reset Code</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              We've simulated sending a password reset code to <span className="font-semibold text-slate-800 dark:text-slate-200">{forgotEmail}</span>.
            </p>
            <div className="p-2.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-250/20 rounded-xl text-xs text-amber-600 dark:text-amber-400 mt-2">
              💡 <strong>Developer Note:</strong> Check the backend server console log output for the reset OTP code.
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

          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Verification Code
              </label>
              <input
                type="text"
                maxLength="6"
                placeholder="123456"
                value={forgotOtp}
                onChange={(e) => setForgotOtp(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none text-center tracking-[0.5em] text-lg font-bold text-slate-800 dark:text-slate-100 transition-all"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                New Password (Min 6 characters)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingForgot}
              className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold py-3.5 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loadingForgot ? <Loader size={18} className="animate-spin" /> : 'Reset Password'}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setForgotMode('forgot')}
              className="text-xs text-slate-400 hover:text-slate-650 hover:underline dark:hover:text-slate-200"
            >
              &larr; Back to request code
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 relative">
      <div className="absolute top-1/4 left-1/3 h-[250px] w-[250px] rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none -z-10"></div>
      
      <div className="w-full max-w-md glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">Welcome Back</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Sign in to access your recommendations and AI tools
          </p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotMode('forgot');
                }}
                className="text-xs text-indigo-500 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader size={18} className="animate-spin" />
            ) : (
              <>
                Sign In <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/40 text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-500 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
