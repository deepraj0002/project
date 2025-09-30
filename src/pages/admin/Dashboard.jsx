import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { Users, BookOpen, FileText, TrendingUp, Shield, Activity } from 'lucide-react';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await adminAPI.getPlatformStats();
        setStats(response);
      } catch (err) {
        setError('Failed to fetch platform statistics');
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };
    const fetchActivity = async () => {
      try {
        const activity = await adminAPI.getRecentActivity();
        setRecentActivity(activity);
      } catch (err) {
        console.error('Failed to fetch recent activity:', err);
      }
    };
    fetchStats();
    fetchActivity();
  }, []);

  const platformStats = [
    {
      label: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12 this week',
    },
    {
      label: 'Total Courses',
      value: stats?.totalCourses || 0,
      icon: BookOpen,
      color: 'bg-green-500',
      change: '+5 this month',
    },
    {
      label: 'Total Quizzes',
      value: stats?.totalQuizzes || 0,
      icon: FileText,
      color: 'bg-purple-500',
      change: '+8 this month',
    },
    {
      label: 'Active Students',
      value: stats?.activeStudents || 0,
      icon: Activity,
      color: 'bg-yellow-500',
      change: '+25 this week',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-purple-100">
              Welcome back, {user?.username}! Monitor platform activity and manage users.
            </p>
          </div>
          <div className="p-3 bg-purple-500 rounded-lg">
            <Shield className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {platformStats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/admin/users"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Users className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">Manage Users</h3>
              <p className="text-sm text-gray-600">View and manage all users</p>
            </div>
          </Link>
          <Link
            to="/admin/courses"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">View Courses</h3>
              <p className="text-sm text-gray-600">Monitor all platform courses</p>
            </div>
          </Link>
          <Link
            to="/admin/quizzes"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FileText className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">View Quizzes</h3>
              <p className="text-sm text-gray-600">Monitor all platform quizzes</p>
            </div>
          </Link>
        </div>
      </div>

     

 
    </div>
  );
};

export default AdminDashboard; 