import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../services/api';
import ThemeWrapper from './ThemeWrapper';
import QuoteRotator from './QuoteRotator';

function Signup() {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    role: 'recruiter'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (!formData.email || !formData.username || !formData.password) {
      setError('All fields are required');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    try {
      setLoading(true);
      await signup(formData);
      alert('✅ Account created successfully! Please login.');
      navigate('/login');
    } catch (err) {
      console.error('Signup error:', err);
      let errorMsg = 'Signup failed. Please try again.';
      if (err.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          errorMsg = err.response.data.detail.map(item => 
            typeof item === 'string' ? item : item.msg || JSON.stringify(item)
          ).join(', ');
        } else {
          errorMsg = String(err.response.data.detail);
        }
      } else if (err.message) {
        errorMsg = String(err.message);
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeWrapper twoColumn={true} leftColumn={<QuoteRotator />}>
      <div className="flex items-center justify-center min-h-[calc(100vh-6rem)]">
        <div 
          className={`bg-white/95 border border-nude-200 rounded-2xl shadow-soft p-8 max-w-md w-full transition transform duration-300 ease-out ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          {/* Avatar/Icon */}
          <div className="flex justify-center mb-6">
            <div className="bg-nude-200 text-taupe-500 rounded-full w-16 h-16 flex items-center justify-center text-2xl font-semibold">
              🎯
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-charcoal-800 font-display mb-2">
              Create Account
            </h2>
            <p className="text-sm text-stone-600">
              Join us and start hiring smarter today
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-danger-500 p-4 rounded-lg">
              <div className="flex items-center">
                <span className="text-danger-500 text-xl mr-2">⚠️</span>
                <p className="text-red-700 font-medium text-sm">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-charcoal-800 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@company.com"
                required
                className="w-full mb-4 px-4 py-3 rounded-md border border-nude-200 bg-nude-50 placeholder:font-light placeholder:text-taupe-400 text-charcoal-800 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition"
                aria-label="Email address"
              />
            </div>

            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-sm font-semibold text-charcoal-800 mb-2">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="johndoe"
                required
                minLength={3}
                className="w-full mb-4 px-4 py-3 rounded-md border border-nude-200 bg-nude-50 placeholder:font-light placeholder:text-taupe-400 text-charcoal-800 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition"
                aria-label="Username"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-charcoal-800 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full mb-4 px-4 py-3 rounded-md border border-nude-200 bg-nude-50 placeholder:font-light placeholder:text-taupe-400 text-charcoal-800 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition"
                aria-label="Password"
              />
              <p className="text-xs text-taupe-400 mt-1">
                Must be at least 6 characters long
              </p>
            </div>

            {/* Role */}
            <div>
              <label htmlFor="role" className="block text-sm font-semibold text-charcoal-800 mb-2">
                Role
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full mb-4 px-4 py-3 rounded-md border border-nude-200 bg-nude-50 text-charcoal-800 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition"
                aria-label="User role"
              >
                <option value="recruiter">Recruiter</option>
                <option value="admin">Admin</option>
              </select>
              <p className="text-xs text-taupe-400 mt-1">
                {formData.role === 'admin' 
                  ? 'Full access to all features and user management' 
                  : 'Manage applications, schedule interviews, and hire candidates'}
              </p>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent-terracotta hover:bg-accent-terracotta/90 text-white font-medium py-3 px-4 rounded-lg shadow-soft transition transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-accent-terracotta/30"
              aria-label="Create account"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Creating Account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Login link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-stone-600">
              Already have an account?{' '}
              <Link 
                to="/login" 
                className="text-sm text-stone-600 hover:text-accent-500 font-semibold transition"
              >
                Sign in here →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </ThemeWrapper>
  );
}

export default Signup;
