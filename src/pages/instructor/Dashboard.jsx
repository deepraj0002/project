import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchInstructorCourses } from '../../store/slices/courseSlice';
import { courseAPI } from '../../services/api';
import { BookOpen, Users, FileText, TrendingUp, Plus, Award, GraduationCap } from 'lucide-react';

const InstructorDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { courses, loading } = useSelector((state) => state.courses);
  const [stats, setStats] = useState({ distinctStudentCount: 0 });

  useEffect(() => {
    dispatch(fetchInstructorCourses());
    fetchInstructorStats();
  }, [dispatch]);

  const fetchInstructorStats = async () => {
    try {
      const response = await courseAPI.getInstructorStats();
      setStats(response);
    } catch (error) {
      console.error('Failed to fetch instructor stats:', error);
    }
  };

  const dashboardStats = [
    {
      label: 'Total Courses',
      value: courses.length,
      icon: BookOpen,
      color: 'bg-blue-500',
      
    },
    {
      label: 'Total Students',
      value: stats.distinctStudentCount,
      icon: Users,
      color: 'bg-green-500',
      
    },
    {
      label: 'Total Quizzes',
      value: courses.reduce((total, course) => total + (course.quizCount || 0), 0),
      icon: FileText,
      color: 'bg-purple-500',
      
    }
    
  ];

  const recentCourses = courses.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">Instructor Dashboard</h1>
            <p className="text-green-100">
              Welcome back, {user?.username}! Manage your courses, track student progress, and create engaging content.
            </p>
          </div>
          <div className="p-3 bg-green-500 rounded-lg">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat, index) => (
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
            to="/instructor/courses/create"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Plus className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">Create Course</h3>
              <p className="text-sm text-gray-600">Start a new course</p>
            </div>
          </Link>
          <Link
            to="/instructor/courses"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">Manage Courses</h3>
              <p className="text-sm text-gray-600">Edit existing courses</p>
            </div>
          </Link>
          <Link
            to="/instructor/quizzes"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FileText className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">Create Quiz</h3>
              <p className="text-sm text-gray-600">Add assessments</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Courses */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Courses</h2>
          <Link
            to="/instructor/courses"
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View all courses
          </Link>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : recentCourses.length > 0 ? (
          <div className="space-y-4">
            {recentCourses.map((course) => (
              <div key={course.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <BookOpen className="h-5 w-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{course.title}</h3>
                    <p className="text-sm text-gray-600">{course.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Users className="h-4 w-4" />
                  <span>{course.enrolledStudentsCount || 0} students</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
            <p className="text-gray-600 mb-4">Create your first course to get started</p>
            <Link
              to="/instructor/courses/create"
              className="btn-primary"
            >
              Create Your First Course
            </Link>
          </div>
        )}
      </div>

      {/* Tips Section */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="p-1 bg-blue-100 rounded">
            <Award className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 mb-1">Instructor Tips</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Create engaging course descriptions to attract students</li>
              <li>• Add quizzes to test student understanding</li>
              <li>• Upload multimedia content to enhance learning</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard; 