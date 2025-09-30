import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchInstructorCourses, deleteCourse } from '../../store/slices/courseSlice';
import { BookOpen, Plus, Edit, Trash2, Users, FileText, MoreVertical, Clock } from 'lucide-react';
import { getImageUrl } from '../../services/api';

const InstructorCourseList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { courses, loading, error } = useSelector((state) => state.courses);
  const [deletingCourseId, setDeletingCourseId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);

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
    dispatch(fetchInstructorCourses());
  }, [dispatch]);

  const handleDelete = async (courseId) => {
    setDeletingCourseId(courseId);
    try {
      await dispatch(deleteCourse(courseId)).unwrap();
      setShowDeleteModal(false);
      setCourseToDelete(null);
    } catch (error) {
      console.error('Course deletion failed:', error);
    } finally {
      setDeletingCourseId(null);
    }
  };

  const confirmDelete = (course) => {
    setCourseToDelete(course);
    setShowDeleteModal(true);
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
            onClick={() => dispatch(fetchInstructorCourses())}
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
          <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-600 mt-1">Manage your courses and content</p>
        </div>
        <button
          onClick={() => navigate('/instructor/courses/create')}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create Course</span>
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
            <p className="text-gray-600 mb-6">Create your first course to get started</p>
            <button
              onClick={() => navigate('/instructor/courses/create')}
              className="btn-primary"
            >
              Create Your First Course
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="card-hover">
              {/* Course Cover Image */}
              <div className="relative mb-4">
                <img
                  src={getImageUrl(course.coverImagePath)}
                  alt={course.title}
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    console.log('Image failed to load:', e.target.src);
                    console.log('Course cover path:', course.coverImagePath);
                    e.target.src = 'http://localhost:8080/default-course.png';
                  }}
                  onLoad={() => {
                    console.log('Image loaded successfully:', course.coverImagePath);
                  }}
                />
                <div className="absolute top-2 right-2">
                  <button
                    onClick={() => confirmDelete(course)}
                    className="p-1 bg-white bg-opacity-90 rounded-full text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium text-gray-600">Course</span>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {course.title}
              </h3>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {course.description}
              </p>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>{course.enrolledStudentsCount || 0} students</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <FileText className="h-4 w-4" />
                    <span>{course.quizCount || 0} quizzes</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{course.durationMinutes ? formatDuration(course.durationMinutes) : 'Duration not set'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => navigate(`/instructor/courses/edit/${course.id}`)}
                  className="btn-secondary flex-1 flex items-center justify-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => navigate(`/instructor/quizzes/create/${course.id}`)}
                  className="btn-primary flex-1 flex items-center justify-center space-x-2"
                >
                  <FileText className="h-4 w-4" />
                  <span>Add Quiz</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && courseToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Course</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete <strong>"{courseToDelete.title}"</strong>? 
              This will remove the course and all associated content permanently.
            </p>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setCourseToDelete(null);
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(courseToDelete.id)}
                disabled={deletingCourseId === courseToDelete.id}
                className="btn-danger flex items-center space-x-2"
              >
                {deletingCourseId === courseToDelete.id ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Course</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorCourseList; 