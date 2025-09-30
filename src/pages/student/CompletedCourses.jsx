import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, Clock, Award, CheckCircle, Trophy } from 'lucide-react';
import { courseAPI } from '../../services/api';
import { getImageUrl } from '../../services/api';

const CompletedCourses = () => {
  const navigate = useNavigate();
  const [completedCourses, setCompletedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCompletedCourses();
  }, []);

  const fetchCompletedCourses = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching completed courses...');
      
      const data = await courseAPI.getCompletedCourses();
      console.log('✅ Completed courses fetched successfully:', data);
      console.log(`Found ${data.length} completed courses`);
      
      setCompletedCourses(data);
    } catch (err) {
      console.error('❌ Error fetching completed courses:', err);
      const errorMessage = err.response?.data || err.message || 'Failed to fetch completed courses.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleViewCourse = (courseId) => {
    navigate(`/student/courses/${courseId}`);
  };

  const handleDebugMarkCompleted = async () => {
    try {
      // First get enrolled courses
      const enrolledCourses = await courseAPI.getEnrolledCourses();
      
      if (enrolledCourses.length === 0) {
        alert('No enrolled courses found. Please enroll in a course first.');
        return;
      }
      
      const courseId = enrolledCourses[0].id;
      const courseTitle = enrolledCourses[0].title;
      
      console.log(`🧪 Debug: Marking course "${courseTitle}" (ID: ${courseId}) as completed`);
      
      // Mark course as completed using the existing API
      const response = await fetch(`/api/student/courses/${courseId}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const responseText = await response.text();
        console.log('✅ Course marked as completed:', responseText);
        
        // Refresh the completed courses list
        fetchCompletedCourses();
        
        alert(`✅ Course "${courseTitle}" marked as completed successfully!`);
      } else {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Debug mark completed failed:', error);
      alert(`❌ Failed to mark course as completed: ${error.message}`);
    }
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
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchCompletedCourses}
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
          <h1 className="text-2xl font-bold text-gray-900">My Completed Courses</h1>
          <p className="text-gray-600 mt-1">Congratulations on your achievements!</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Trophy className="h-4 w-4" />
            <span>{completedCourses.length} completed courses</span>
          </div>
          <button
            onClick={handleDebugMarkCompleted}
            className="btn-secondary text-xs"
            title="Debug: Mark first enrolled course as completed"
          >
            🧪 Debug Complete
          </button>
        </div>
      </div>

      {completedCourses.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <Trophy className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No completed courses yet</h3>
            <p className="text-gray-600 mb-6">Complete quizzes in your enrolled courses to see them here.</p>
            <a
              href="/student/enrolled-courses"
              className="btn-primary"
            >
              View Enrolled Courses
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {completedCourses.map((course) => (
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
                  <div className="flex items-center space-x-1 bg-green-100 bg-opacity-90 rounded-full px-2 py-1">
                    <CheckCircle className="h-3 w-3 text-green-500 fill-current" />
                    <span className="text-xs text-green-700">Completed</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium text-gray-600">Completed</span>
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
                  <span>100%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: '100%' }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {course.completedQuizzesCount || 0} of {course.quizCount} quizzes completed
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
                <button 
                  onClick={() => handleViewCourse(course.id)}
                  className="btn-primary w-full flex items-center justify-center space-x-2"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>View Course</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Achievement Stats */}
      {completedCourses.length > 0 && (
        <div className="card bg-gradient-to-r from-green-50 to-emerald-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Achievements</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">{completedCourses.length}</div>
              <div className="text-sm text-gray-600">Courses Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {completedCourses.reduce((total, course) => total + (course.quizCount || 0), 0)}
              </div>
              <div className="text-sm text-gray-600">Total Quizzes Passed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {completedCourses.reduce((total, course) => total + (course.completedQuizzesCount || 0), 0)}
              </div>
              <div className="text-sm text-gray-600">Quizzes Taken</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompletedCourses; 