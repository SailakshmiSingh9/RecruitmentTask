import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApplicationList from './ApplicationList';
import NewApplicationForm from './NewApplicationForm';
import ThemeWrapper from './ThemeWrapper';
import { getCurrentUser, getApplications, removeToken } from '../services/api';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showNewAppModal, setShowNewAppModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    interviewed: 0,
    hired: 0,
    rejected: 0,
    on_hold: 0
  });
  const perPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    // Reset to page 1 when filters change
    setCurrentPage(1);
    fetchApplications(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, statusFilter]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const userData = await getCurrentUser();
      setUser(userData);
      
      await fetchApplications(1);
      
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message || 'Failed to load dashboard');
      
      if (err.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async (page = 1, retryCount = 0) => {
    // Prevent infinite retries
    const MAX_RETRIES = 2;
    if (retryCount >= MAX_RETRIES) {
      setError('Failed to load applications after multiple attempts. Please refresh the page.');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null); // Clear previous errors
      const status = statusFilter !== 'all' ? statusFilter : null;
      const search = searchTerm || null;
      
      const data = await getApplications(page, perPage, status, search);
      
      setApplications(data.items || []);
      setTotalPages(data.total_pages || 1);
      setTotalCount(data.total || 0);
      setCurrentPage(data.page || 1);
      
      // Update stats from backend
      if (data.stats) {
        setStats({
          total: data.stats.total || 0,
          pending: data.stats.pending || 0,
          shortlisted: data.stats.shortlisted || 0,
          interviewed: data.stats.interviewed || 0,
          hired: data.stats.hired || 0,
          rejected: data.stats.rejected || 0,
          on_hold: data.stats.on_hold || 0
        });
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
      
      // Handle specific error types
      let errorMessage = 'Failed to load applications';
      if (err.response?.status === 500) {
        errorMessage = 'Server error. Please try again later or contact support.';
      } else if (err.response?.status === 401) {
        errorMessage = 'Session expired. Please log in again.';
        handleLogout();
        return;
      } else if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        errorMessage = 'Network error. Please check your connection and ensure the backend server is running.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      
      // Don't retry on 401 or if already retried
      if (err.response?.status !== 401 && retryCount < MAX_RETRIES) {
        // Retry after a short delay
        setTimeout(() => {
          fetchApplications(page, retryCount + 1);
        }, 1000 * (retryCount + 1)); // Exponential backoff
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate('/login');
  };

  const refreshApplications = async () => {
    await fetchApplications(currentPage);
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
  };

  if (loading) {
    return (
      <ThemeWrapper>
        <div className="flex items-center justify-center min-h-[calc(100vh-6rem)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-t-4 border-accent-500 mx-auto"></div>
            <p className="mt-6 text-lg font-medium text-charcoal-800">Loading dashboard...</p>
            <p className="mt-2 text-sm text-stone-600">Fetching your recruitment data</p>
          </div>
        </div>
      </ThemeWrapper>
    );
  }

  if (error) {
    return (
      <ThemeWrapper>
        <div className="flex items-center justify-center min-h-[calc(100vh-6rem)]">
          <div className="text-center max-w-md bg-white/95 border border-nude-200 rounded-2xl shadow-soft p-8">
            <div className="text-danger-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-semibold text-charcoal-800 mb-2">Oops! Something went wrong</h2>
            <p className="text-stone-600 mb-6">{error}</p>
            <button 
              onClick={loadDashboardData}
              className="px-8 py-3 bg-accent-500 hover:bg-accent-600 text-white rounded-lg transition shadow font-medium focus:outline-none focus:ring-2 focus:ring-accent-500/30"
            >
              Try Again
            </button>
          </div>
        </div>
      </ThemeWrapper>
    );
  }

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 7;
    
    if (totalPages <= maxVisible) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => fetchApplications(i)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              i === currentPage
                ? 'bg-accent-sage text-white border border-accent-sage'
                : 'bg-white text-charcoal-800 border border-nude-300 hover:bg-nude-100'
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      // Show smart pagination: 1 ... 4 5 6 ... 10
      pages.push(
        <button
          key={1}
          onClick={() => fetchApplications(1)}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            1 === currentPage
              ? 'bg-accent-sage text-white border border-accent-sage'
              : 'bg-white text-charcoal-800 border border-nude-300 hover:bg-nude-100'
          }`}
        >
          1
        </button>
      );
      
      if (currentPage > 3) {
        pages.push(
          <span key="dots1" className="px-2 text-nude-600">
            ...
          </span>
        );
      }
      
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(
          <button
            key={i}
            onClick={() => fetchApplications(i)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              i === currentPage
                ? 'bg-accent-sage text-white border border-accent-sage'
                : 'bg-white text-charcoal-800 border border-nude-300 hover:bg-nude-100'
            }`}
          >
            {i}
          </button>
        );
      }
      
      if (currentPage < totalPages - 2) {
        pages.push(
          <span key="dots2" className="px-2 text-nude-600">
            ...
          </span>
        );
      }
      
      pages.push(
        <button
          key={totalPages}
          onClick={() => fetchApplications(totalPages)}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            totalPages === currentPage
              ? 'bg-accent-sage text-white border border-accent-sage'
              : 'bg-white text-charcoal-800 border border-nude-300 hover:bg-nude-100'
          }`}
        >
          {totalPages}
        </button>
      );
    }
    
    return pages;
  };

  return (
    <ThemeWrapper
      twoColumn={true}
      leftColumn={
        <div className="space-y-6">
          {/* Stats summary in sidebar (no quotes on dashboard) */}
          <div className="bg-nude-100/80 backdrop-blur-sm rounded-xl p-6 border border-nude-200">
            <h3 className="text-sm font-semibold text-charcoal-800 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-600">Total</span>
                <span className="text-lg font-semibold text-charcoal-800">{stats.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-600">Shortlisted</span>
                <span className="text-lg font-semibold text-accent-rose">{stats.shortlisted}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-600">Interviewed</span>
                <span className="text-lg font-semibold text-info-soft">{stats.interviewed}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-600">Hired</span>
                <span className="text-lg font-semibold text-success-soft">{stats.hired}</span>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white/95 border border-nude-200 rounded-2xl shadow-soft p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-semibold text-charcoal-800 font-display">
                Recruitment Hub
              </h1>
              {user && (
                <p className="text-stone-600 mt-1 text-sm">
                  Welcome back, <span className="font-semibold text-charcoal-800">{user.username || user.email}</span>
                </p>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-nude-200 hover:bg-nude-300 text-charcoal-800 rounded-lg transition font-medium text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/30"
              aria-label="Logout"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {/* Total */}
          <div className="bg-white/95 border border-nude-200 rounded-xl shadow-soft p-4 hover:shadow-lg hover:-translate-y-1 transition transform duration-200">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1">Total</p>
            <p className="text-3xl font-semibold text-charcoal-800">{stats.total}</p>
          </div>

          {/* Pending */}
          <div className="bg-white/95 border border-nude-200 rounded-xl shadow-soft p-4 hover:shadow-lg hover:-translate-y-1 transition transform duration-200">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1">Pending</p>
            <p className="text-3xl font-semibold text-charcoal-800">{stats.pending}</p>
          </div>

          {/* Shortlisted */}
          <div className="bg-white/95 border border-nude-200 rounded-xl shadow-soft p-4 hover:shadow-lg hover:-translate-y-1 transition transform duration-200">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1">Shortlisted</p>
            <p className="text-3xl font-semibold text-accent-600">{stats.shortlisted}</p>
          </div>

          {/* Interviewed */}
          <div className="bg-white/95 border border-nude-200 rounded-xl shadow-soft p-4 hover:shadow-lg hover:-translate-y-1 transition transform duration-200">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1">Interviewed</p>
            <p className="text-3xl font-semibold text-accent-600">{stats.interviewed}</p>
          </div>

          {/* Hired */}
          <div className="bg-white/95 border border-nude-200 rounded-xl shadow-soft p-4 hover:shadow-lg hover:-translate-y-1 transition transform duration-200">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1">Hired</p>
            <p className="text-3xl font-semibold text-success-500">{stats.hired}</p>
          </div>

          {/* On Hold */}
          <div className="bg-white/95 border border-nude-200 rounded-xl shadow-soft p-4 hover:shadow-lg hover:-translate-y-1 transition transform duration-200">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1">On Hold</p>
            <p className="text-3xl font-semibold text-charcoal-800">{stats.on_hold}</p>
          </div>

          {/* Rejected */}
          <div className="bg-white/95 border border-nude-200 rounded-xl shadow-soft p-4 hover:shadow-lg hover:-translate-y-1 transition transform duration-200">
            <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1">Rejected</p>
            <p className="text-3xl font-semibold text-danger-500">{stats.rejected}</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white/95 border border-nude-200 rounded-2xl shadow-soft p-6">
          <h3 className="text-lg font-semibold text-charcoal-800 mb-4">Search & Filter</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-charcoal-800 mb-2">
                Search Candidates
              </label>
              <input
                type="text"
                placeholder="Search by name, email, or position..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-4 py-2 rounded-md border border-nude-200 bg-nude-50 text-charcoal-800 placeholder:text-taupe-400 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition"
                aria-label="Search candidates"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-charcoal-800 mb-2">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="w-full px-4 py-2 rounded-md border border-nude-200 bg-nude-50 text-charcoal-800 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 transition"
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interviewed">Interviewed</option>
                <option value="hired">Hired</option>
                <option value="on-hold">On Hold</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <div className="text-sm text-stone-600">
              Showing {applications.length > 0 ? (currentPage - 1) * perPage + 1 : 0} - {Math.min(currentPage * perPage, totalCount)} of {totalCount} candidates
            </div>
            <button
              onClick={() => setShowNewAppModal(true)}
              className="px-4 py-2 bg-accent-terracotta hover:bg-accent-terracotta/90 text-white rounded-lg transition font-medium shadow-soft focus:outline-none focus:ring-2 focus:ring-accent-terracotta/30 transform hover:-translate-y-0.5"
              aria-label="Create new application"
            >
              + New Application
            </button>
          </div>
        </div>

        {/* Applications List */}
        <ApplicationList 
          applications={applications} 
          onRefresh={refreshApplications}
          isLoading={loading}
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white/95 border border-nude-200 rounded-2xl shadow-soft p-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              {/* Page Info */}
              <div className="text-sm font-medium text-nude-600">
                Showing {(currentPage - 1) * perPage + 1} - {Math.min(currentPage * perPage, totalCount)} of {totalCount} candidates
              </div>
              
              {/* Page Controls */}
              <div className="flex items-center gap-2">
                {/* Previous Button */}
                <button 
                  onClick={() => fetchApplications(currentPage - 1)}
                  disabled={currentPage === 1 || loading}
                  className="px-4 py-2 bg-white border border-nude-300 text-charcoal-800 rounded-md font-medium transition-all hover:bg-nude-100 hover:border-nude-400 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                
                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {renderPageNumbers()}
                </div>
                
                {/* Next Button */}
                <button 
                  onClick={() => fetchApplications(currentPage + 1)}
                  disabled={currentPage === totalPages || loading}
                  className="px-4 py-2 bg-white border border-nude-300 text-charcoal-800 rounded-md font-medium transition-all hover:bg-nude-100 hover:border-nude-400 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* New Application Modal */}
      {showNewAppModal && (
        <NewApplicationForm
          onClose={() => setShowNewAppModal(false)}
          onSuccess={refreshApplications}
        />
      )}
    </ThemeWrapper>
  );
}

export default Dashboard;
