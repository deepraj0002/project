import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchCourses, enrollInCourse, unenrollFromCourse, fetchEnrolledCourses } from '../../store/slices/courseSlice';
import { BookOpen, User, Clock, Star, Play, LogOut } from 'lucide-react';
import { toast } from 'react-toastify';
import { getImageUrl } from '../../services/api';

const CourseList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { courses, loading, error, enrolledCourses } = useSelector((state) => state.courses);
  const [enrollingCourseId, setEnrollingCourseId] = useState(null);
  const [unenrollingCourseId, setUnenrollingCourseId] = useState(null);

  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes} minutes`;
    } else if (minutes % 60 === 0) {
      return `${minutes / 60} hours`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours} hours ${remainingMinutes} minutes`;
    }
  };

  useEffect(() => {
    dispatch(fetchCourses());
    dispatch(fetchEnrolledCourses());
  }, [dispatch]);

  const handleEnroll = async (courseId) => {
    setEnrollingCourseId(courseId);
    try {
      await dispatch(enrollInCourse(courseId)).unwrap();
      toast.success('Enrolled in course successfully!');
      // Refresh enrolled courses
      dispatch(fetchEnrolledCourses());
    } catch (error) {
      console.error('Enrollment failed:', error);
      const errorMessage = error?.message || error?.response?.data || 'Failed to enroll in course.';
      toast.error(errorMessage);
    } finally {
      setEnrollingCourseId(null);
    }
  };

  const handleUnenroll = async (courseId) => {
    setUnenrollingCourseId(courseId);
    try {
      await dispatch(unenrollFromCourse(courseId)).unwrap();
      toast.success('Successfully unenrolled from course');
      // Refresh enrolled courses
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

  const isEnrolled = (courseId) => enrolledCourses.some(c => c.id === courseId);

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
            onClick={() => dispatch(fetchCourses())}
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
        <h1 className="text-2xl font-bold text-gray-900">Available Courses</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <BookOpen className="h-4 w-4" />
          <span>{courses.length} courses available</span>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No courses available</h3>
            <p className="text-gray-600">Check back later for new courses.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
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
                  <div className="flex items-center space-x-1 bg-white bg-opacity-90 rounded-full px-2 py-1">
                    <Star className="h-3 w-3 text-yellow-400 fill-current" />
                    <span className="text-xs text-gray-700">4.5</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium text-gray-600">Course</span>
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
                  <User className="h-4 w-4" />
                  <span>{course.instructorName}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>{course.durationMinutes ? formatDuration(course.durationMinutes) : 'Duration not set'}</span>
                </div>
              </div>

              {isEnrolled(course.id) ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleContinueLearning(course.id)}
                    className="flex-1 flex items-center justify-center btn-primary"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Continue Learning
                  </button>
                  <button
                    onClick={() => handleUnenroll(course.id)}
                    disabled={unenrollingCourseId === course.id}
                    className="flex-1 flex items-center justify-center btn-danger"
                  >
                    {unenrollingCourseId === course.id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <LogOut className="h-4 w-4 mr-2" />
                    )}
                    {unenrollingCourseId === course.id ? 'Unenrolling...' : 'Unenroll'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleEnroll(course.id)}
                  disabled={enrollingCourseId === course.id}
                  className="w-full flex items-center justify-center btn-primary"
                >
                  {enrollingCourseId === course.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Enrolling...
                    </>
                  ) : (
                    'Enroll Now'
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseList; 