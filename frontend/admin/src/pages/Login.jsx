import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ArrowRight } from '../components/Icons';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: 'admin@mminterior.com',
      password: 'admin123',
    },
  });

  const onSubmit = async (data) => {
    try {
      const res = await api.post('/auth/login', {
        email: data.email,
        password: data.password,
      });
      const { token, admin } = res.data;
      login(token, admin);
      navigate(from, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const message =
        status === 401
          ? 'Invalid email or password.'
          : err.response?.data?.message || 'Login failed. Please try again.';
      setError('root', { message });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] dark:bg-matte-black px-6 select-none font-sans transition-colors duration-300">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.08),transparent_50%)] pointer-events-none" />

      <div className="w-full max-w-md glass-card p-10 flex flex-col gap-8 relative overflow-hidden border border-gray-200/50 dark:border-warm-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_50px_rgba(0,0,0,0.8)] transition-all duration-300">
        {/* Upper Logo */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-soft-gold/10 border border-soft-gold/20 flex items-center justify-center text-soft-gold mb-2">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl text-charcoal dark:text-warm-white tracking-widest font-bold">
            MM <span className="font-sans font-light text-stone-grey text-lg">PORTAL</span>
          </h1>
          <p className="text-stone-grey text-xs tracking-wider uppercase font-light">
            Enter Credentials to access SaaS panel
          </p>
        </div>

        {/* Root / 401 error notification */}
        {errors.root && (
          <div className="px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs text-center font-medium">
            {errors.root.message}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">
              Corporate Email
            </label>
            <input
              type="email"
              placeholder="admin@mminterior.com"
              className="w-full bg-white dark:bg-luxury-black/40 border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-3 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-colors"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            {errors.email && (
              <p className="text-red-500 dark:text-red-400 text-[10px] mt-0.5">{errors.email.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">
              Security Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full bg-white dark:bg-luxury-black/40 border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-3 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-colors"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && (
              <p className="text-red-500 dark:text-red-400 text-[10px] mt-0.5">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3.5 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 transform active:scale-98 transition-all shadow-[0_4px_15px_rgba(212,175,55,0.2)]"
          >
            <span>{isSubmitting ? 'Authorizing Access...' : 'Verify Session'}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Demo Hint Footer */}
        <div className="text-center pt-2 border-t border-gray-200 dark:border-warm-white/5">
          <p className="text-[10px] text-stone-grey font-light">
            Demo Details:{' '}
            <span className="text-soft-gold">admin@mminterior.com</span> /{' '}
            <span className="text-soft-gold font-semibold">admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
