import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getAllUsers, getUserActivities, removeToken } from '../services/api';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userActivities, setUserActivities] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchUser();
    fetchUsers();
  }, []);

  const fetchUser = async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData);
      if (userData.role !== 'admin') {
        navigate('/dashboard');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        setError('Failed to load user data');
      }
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const usersData = await getAllUsers();
      setUsers(usersData);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else if (err.response?.status === 403) {
        navigate('/dashboard');
      } else {
        setError(err.response?.data?.detail || 'Failed to load users');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserActivities = async (userId) => {
    try {
      const activities = await getUserActivities(userId);
      setUserActivities(activities);
      setSelectedUser(userId);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to load user activities');
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              {user && (
                <p className="text-sm text-gray-600">
                  Welcome, <span className="font-medium">{user.username}</span> ({user.email})
                </p>
              )}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Applications
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Users List */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">All Users</h2>
            <div className="space-y-4">
              {users.map((u) => (
                <div
                  key={u.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedUser === u.id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => fetchUserActivities(u.id)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-900">{u.username}</h3>
                      <p className="text-sm text-gray-500">{u.email}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Role: <span className="font-medium">{u.role}</span>
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        u.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="mt-3 flex space-x-4 text-sm">
                    <span className="text-gray-600">
                      Applications: <span className="font-medium">{u.applications_count}</span>
                    </span>
                    <span className="text-gray-600">
                      Interviews: <span className="font-medium">{u.interviews_count}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* User Activities */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {userActivities ? 'User Activities' : 'Select a user to view activities'}
            </h2>
            {userActivities && (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-900">
                    {userActivities.user.username} ({userActivities.user.email})
                  </h3>
                  <p className="text-sm text-gray-600">Role: {userActivities.user.role}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-gray-600">Total Applications</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {userActivities.statistics.total_applications}
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-600">Total Interviews</p>
                    <p className="text-2xl font-bold text-green-600">
                      {userActivities.statistics.total_interviews}
                    </p>
                  </div>
                </div>

                {userActivities.applications.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Recent Applications</h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {userActivities.applications.slice(0, 5).map((app) => (
                        <div key={app.id} className="p-2 bg-gray-50 rounded text-sm">
                          <p className="font-medium">{app.candidate_name}</p>
                          <p className="text-gray-600 text-xs">{app.candidate_email}</p>
                          <span className="text-xs text-gray-500">Status: {app.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {userActivities.interviews.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Recent Interviews</h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {userActivities.interviews.slice(0, 5).map((interview) => (
                        <div key={interview.id} className="p-2 bg-gray-50 rounded text-sm">
                          <p className="font-medium">
                            Interview #{interview.id} - App #{interview.application_id}
                          </p>
                          <p className="text-gray-600 text-xs">
                            {new Date(interview.scheduled_datetime).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

