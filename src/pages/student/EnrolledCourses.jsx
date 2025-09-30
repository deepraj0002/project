import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchEnrolledCourses, unenrollFromCourse } from '../../store/slices/courseSlice';
import { BookOpen, Users, Clock, Award, Play, LogOut, CheckCircle, Bug } from 'lucide-react';
import { toast } from 'react-toastify';
import { getImageUrl, courseAPI } from '../../services/api';
import { quizAPI } from '../../services/api';
import { processEnrolledCourses, getCourseStatistics } from '../../utils/courseUtils';

const EnrolledCourses = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enrolledCourses, loading, error } = useSelector((state) => state.courses);
  const [unenrollingCourseId, setUnenrollingCourseId] = useState(null);

  useEffect(() => {
    dispatch(fetchEnrolledCourses());
    
    // Auto-refresh every 10 seconds to catch completion updates
    const refreshInterval = setInterval(() => {
      console.log('🔄 Auto-refreshing enrolled courses data...');
      dispatch(fetchEnrolledCourses());
    }, 10000);
    
    // Listen for course completion events from other components
    const handleCourseCompleted = (event) => {
      console.log('📢 Received courseCompleted event:', event.detail);
      console.log('🔄 Force refreshing due to course completion...');
      dispatch(fetchEnrolledCourses());
      
      // Show a notification that the page is updating
      toast.info('📊 Updating course statistics...', {
        position: 'top-left',
        autoClose: 2000
      });
    };
    
    window.addEventListener('courseCompleted', handleCourseCompleted);
    
    return () => {
      clearInterval(refreshInterval);
      window.removeEventListener('courseCompleted', handleCourseCompleted);
    };
  }, [dispatch]);

  const handleUnenroll = async (courseId) => {
    setUnenrollingCourseId(courseId);
    try {
      await dispatch(unenrollFromCourse(courseId)).unwrap();
      toast.success('Successfully unenrolled from course');
      // Refresh enrolled courses list
      dispatch(fetchEnrolledCourses());
    } catch (error) {
      console.error('Unenrollment failed:', error);
      toast.error('Failed to unenroll from course');
    } finally {
      setUnenrollingCourseId(null);
    }
  };

  const handleContinueLearning = (courseId) => {
    navigate(`/student/courses/${courseId}`);
  };

  const handleDebugEnrollmentStatus = async () => {
    try {
      console.log('🔍 Getting debug enrollment status...');
      const debugInfo = await courseAPI.getDebugEnrollmentStatus();
      console.log('=== DEBUG ENROLLMENT STATUS ===');
      console.log('Student ID:', debugInfo.studentId);
      console.log('Student Name:', debugInfo.studentName);
      console.log('Total Enrollments:', debugInfo.totalEnrollments);
      console.log('Completed Count:', debugInfo.completedCount);
      console.log('In Progress Count:', debugInfo.inProgressCount);
      console.log('Enrollment Details:', debugInfo.enrollments);
      console.log('=== END DEBUG ===');
      
      toast.success(`Debug: ${debugInfo.completedCount} completed, ${debugInfo.inProgressCount} in progress`, {
        autoClose: 3000
      });
    } catch (error) {
      console.error('Debug failed:', error);
      toast.error('Debug failed: ' + error.message);
    }
  };

  // Process courses to fix undefined isCompleted fields
  const processedCourses = processEnrolledCourses(enrolledCourses);
  
  // Filter courses using processed data
  const inProgressCourses = processedCourses.filter(course => !course.isCompleted);
  const completedCourses = processedCourses.filter(course => course.isCompleted);
  
  // Get statistics using utility function
  const stats = getCourseStatistics(processedCourses);
  const totalEnrolledCourses = stats.total;
  const totalCompletedCourses = stats.completed;
  const totalInProgressCourses = stats.inProgress;
  const totalQuizzesTaken = stats.totalQuizzes;

  // Debug logging
  console.log('=== ENROLLED COURSES DEBUG ===');
  console.log('Total enrolled courses:', totalEnrolledCourses);
  console.log('Total in-progress courses:', totalInProgressCourses);
  console.log('Total completed courses:', totalCompletedCourses);
  console.log('Total quizzes taken:', totalQuizzesTaken);
  
  // Log original vs processed data
  enrolledCourses.forEach((course, index) => {
    const processed = processedCourses[index];
    console.log(`Course: ${course.title}`);
    console.log(`  - Original isCompleted: ${course.isCompleted}`);
    console.log(`  - Processed isCompleted: ${processed.isCompleted}`);
    console.log(`  - progressPercentage: ${course.progressPercentage}%`);
    
    if (course.isCompleted !== processed.isCompleted) {
      console.log(`  🔧 Fixed undefined isCompleted using fallback logic`);
    }
  });
  console.log('=== END ENROLLED COURSES DEBUG ===');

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
            onClick={() => dispatch(fetchEnrolledCourses())}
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Enrolled Courses</h1>
          <p className="text-gray-600 mt-1">Continue your learning journey</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <BookOpen className="h-4 w-4" />
            <span>{enrolledCourses.length} enrolled courses</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Award className="h-4 w-4 text-blue-500" />
            <span>{totalInProgressCourses} in progress</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span>{totalCompletedCourses} completed</span>
          </div>
          <button
            onClick={() => {
              console.log('🔄 Manual refresh triggered...');
              dispatch(fetchEnrolledCourses());
              toast.info('🔄 Refreshing course data...', { autoClose: 1500 });
            }}
            className="btn-primary flex items-center space-x-2"
          >
            <Award className="h-4 w-4" />
            <span>Refresh</span>
          </button>
          
        </div>
      </div>

      {enrolledCourses.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No enrolled courses</h3>
            <p className="text-gray-600 mb-6">You haven't enrolled in any courses yet.</p>
            <a
              href="/student/courses"
              className="btn-primary"
            >
              Browse Available Courses
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedCourses.map((course) => (
            <div key={course.id} className="card-hover">
              {/* Course Cover Image */}
              <div className="relative mb-4">
                <img
                  src={getImageUrl(course.coverImagePath)}
                  alt={course.title}
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src = '/default-course.png';
                  }}
                />
                <div className="absolute top-2 right-2">
                  <div className={`flex items-center space-x-1 bg-opacity-90 rounded-full px-2 py-1 ${
                    course.isCompleted 
                      ? 'bg-green-100' 
                      : 'bg-white'
                  }`}>
                    {course.isCompleted ? (
                      <>
                        <CheckCircle className="h-3 w-3 text-green-500 fill-current" />
                        <span className="text-xs text-green-700">Completed</span>
                      </>
                    ) : (
                      <>
                        <Award className="h-3 w-3 text-yellow-400 fill-current" />
                        <span className="text-xs text-gray-700">In Progress</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium text-gray-600">Enrolled</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-xs text-gray-500">{course.enrolledStudentsCount || 0} students</span>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                {course.title}
              </h3>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {course.description}
              </p>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Users className="h-4 w-4" />
                  <span>{course.instructorName}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>{course.quizCount} quizzes</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                  <span>Progress</span>
                  <span>{course.progressPercentage || 0}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${course.progressPercentage || 0}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {course.completedQuizzesCount || 0} of {course.quizCount} quizzes completed
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
                <button 
                  onClick={() => handleContinueLearning(course.id)}
                  className={`flex-1 flex items-center justify-center space-x-2 ${
                    course.isCompleted 
                      ? 'bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors' 
                      : 'btn-primary'
                  }`}
                >
                  {course.isCompleted ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      <span>View Course</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Continue Learning</span>
                    </>
                  )}
                </button>
                <button 
                  onClick={() => handleUnenroll(course.id)}
                  className="btn-secondary flex-1 flex items-center justify-center space-x-2"
                  disabled={unenrollingCourseId === course.id}
                >
                  {unenrollingCourseId === course.id ? (
                    <div className="animate-spin h-4 w-4 text-gray-600"></div>
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                  <span>{unenrollingCourseId === course.id ? 'Unenrolling...' : 'Unenroll'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      {totalEnrolledCourses > 0 && (
        <div className="card bg-gradient-to-r from-primary-50 to-secondary-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Learning Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">{totalInProgressCourses}</div>
              <div className="text-sm text-gray-600">In Progress Courses</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">{totalCompletedCourses}</div>
              <div className="text-sm text-gray-600">Completed Courses</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">{totalQuizzesTaken}</div>
              <div className="text-sm text-gray-600">Quizzes Taken</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnrolledCourses; 