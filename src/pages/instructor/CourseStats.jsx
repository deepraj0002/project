import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchCourseStats } from '../../store/slices/courseSlice';
import { BookOpen, Users, Award, TrendingUp, CheckCircle, Clock, BarChart3 } from 'lucide-react';
import { toast } from 'react-toastify';
import { getImageUrl } from '../../services/api';

const CourseStats = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { courseStats, loading, error } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(fetchCourseStats());
  }, [dispatch]);

  const handleViewCourseDetails = (courseId) => {
    navigate(`/instructor/courses/${courseId}`);
  };

  const handleViewEnrollments = (courseId) => {
    navigate(`/instructor/courses/${courseId}/enrollments`);
  };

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
          <BarChart3 className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Course Statistics</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => dispatch(fetchCourseStats())}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const totalEnrollments = courseStats.reduce((sum, course) => sum + course.totalEnrollments, 0);
  const totalCompleted = courseStats.reduce((sum, course) => sum + course.completedEnrollments, 0);
  const totalInProgress = courseStats.reduce((sum, course) => sum + course.inProgressEnrollments, 0);
  const averageProgress = courseStats.length > 0 
    ? Math.round(courseStats.reduce((sum, course) => sum + course.averageProgress, 0) / courseStats.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Course Statistics</h1>
          <p className="text-gray-600 mt-1">
            Track the performance and completion rates of your courses.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <BarChart3 className="h-5 w-5 text-primary-600" />
          <span>{courseStats.length} Courses</span>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Enrollments</p>
              <p className="text-2xl font-bold">{totalEnrollments}</p>
            </div>
            <Users className="h-8 w-8 text-blue-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Completed</p>
              <p className="text-2xl font-bold">{totalCompleted}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm">In Progress</p>
              <p className="text-2xl font-bold">{totalInProgress}</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Avg Progress</p>
              <p className="text-2xl font-bold">{averageProgress}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Course Statistics */}
      {courseStats.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Course Statistics Available</h3>
            <p className="text-gray-600 mb-6">
              Create courses to start tracking student progress and completion rates.
            </p>
            <button
              onClick={() => navigate('/instructor/courses/create')}
              className="btn-primary"
            >
              Create Course
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {courseStats.map((course) => (
            <div key={course.courseId} className="card">
              <div className="flex items-start space-x-4">
                {/* Course Image */}
                <div className="flex-shrink-0">
                  <img
                    src={getImageUrl(course.coverImagePath)}
                    alt={course.courseTitle}
                    className="w-24 h-24 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src = '/default-course.png';
                    }}
                  />
                </div>

                {/* Course Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {course.courseTitle}
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                        {course.courseDescription}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewCourseDetails(course.courseId)}
                        className="btn-secondary text-sm"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => handleViewEnrollments(course.courseId)}
                        className="btn-primary text-sm"
                      >
                        Enrollments
                      </button>
                    </div>
                  </div>

                  {/* Statistics Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">{course.totalEnrollments}</p>
                      <p className="text-sm text-gray-600">Total Students</p>
                    </div>
                    
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">{course.completedEnrollments}</p>
                      <p className="text-sm text-gray-600">Completed</p>
                    </div>
                    
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <p className="text-2xl font-bold text-yellow-600">{course.inProgressEnrollments}</p>
                      <p className="text-sm text-gray-600">In Progress</p>
                    </div>
                    
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">{Math.round(course.averageProgress)}%</p>
                      <p className="text-sm text-gray-600">Avg Progress</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                      <span>Completion Rate</span>
                      <span>
                        {course.totalEnrollments > 0 
                          ? Math.round((course.completedEnrollments / course.totalEnrollments) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ 
                          width: `${course.totalEnrollments > 0 
                            ? (course.completedEnrollments / course.totalEnrollments) * 100 
                            : 0}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Course Content Stats */}
                  <div className="mt-4 flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <BookOpen className="h-4 w-4" />
                      <span>{course.totalMaterials} Materials</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Award className="h-4 w-4" />
                      <span>{course.totalQuizzes} Quizzes</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseStats; 