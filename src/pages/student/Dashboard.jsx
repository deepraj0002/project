import React from 'react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchCourses, fetchEnrolledCourses } from '../../store/slices/courseSlice';
import { fetchQuizzes } from '../../store/slices/quizSlice';
import { quizAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { BookOpen, FileText, Award, Users, User } from 'lucide-react';

const StudentDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { courses, enrolledCourses, loading } = useSelector((state) => state.courses);
  const { quizzes } = useSelector((state) => state.quizzes);
  const [completedQuizzes, setCompletedQuizzes] = React.useState(0);

  useEffect(() => {
    dispatch(fetchCourses());
    dispatch(fetchEnrolledCourses());
    dispatch(fetchQuizzes());
    fetchCompletedQuizzes();
    
    // Listen for course completion events to update dashboard
    const handleCourseCompleted = (event) => {
      console.log('🏠 Dashboard: Received courseCompleted event:', event.detail);
      console.log('🔄 Dashboard: Refreshing all data...');
      
      // Refresh all dashboard data
      dispatch(fetchEnrolledCourses());
      fetchCompletedQuizzes();
      
      // Show update notification
      toast.success('📊 Dashboard updated! Course completed.', {
        position: 'top-right',
        autoClose: 3000
      });
    };
    
    window.addEventListener('courseCompleted', handleCourseCompleted);
    
    return () => {
      window.removeEventListener('courseCompleted', handleCourseCompleted);
    };
  }, [dispatch]);

  const fetchCompletedQuizzes = async () => {
    try {
      const results = await quizAPI.getQuizResults();
      setCompletedQuizzes(results.length);
    } catch (error) {
      setCompletedQuizzes(0);
    }
  };

  const stats = [
    {
      label: 'Available Courses',
      value: courses.length,
      icon: BookOpen,
      color: 'bg-blue-500',
    },
    {
      label: 'Available Quizzes',
      value: quizzes.length,
      icon: FileText,
      color: 'bg-green-500',
    },
    {
      label: 'Completed Quizzes',
      value: completedQuizzes,
      icon: Award,
      color: 'bg-purple-500',
    },
    {
      label: 'Enrolled Courses',
      value: enrolledCourses.length,
      icon: Users,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">Student Dashboard</h1>
            <p className="text-blue-100">
              Welcome back, {user?.username}! Continue your learning journey and explore new courses and quizzes.
            </p>
          </div>
          <div className="p-3 bg-blue-500 rounded-lg">
            <User className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Courses */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Courses</h2>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.slice(0, 6).map((course) => (
              <div key={course.id} className="card-hover">
                <h3 className="font-semibold text-gray-900 mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm mb-3">{course.description}</p>
                <p className="text-xs text-gray-500">Instructor: {course.instructorName}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No courses available at the moment.</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            to="/student/courses"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">Browse Courses</h3>
              <p className="text-sm text-gray-600">Explore available courses</p>
            </div>
          </Link>
                      <Link
              to="/student/quizzes"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FileText className="h-8 w-8 text-primary-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">Take Quizzes</h3>
                <p className="text-sm text-gray-600">Test your knowledge</p>
              </div>
            </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard; 