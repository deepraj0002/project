import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus, Edit, Trash2, Users, Clock, MoreVertical, Calendar } from 'lucide-react';
import { quizAPI, courseAPI } from '../../services/api';
import { formatQuizDate } from '../../utils/courseUtils';

const InstructorQuizList = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingQuizId, setDeletingQuizId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [showCourseSelection, setShowCourseSelection] = useState(false);
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  // Debug: Log quiz data when it changes
  useEffect(() => {
    console.log('🔍 DEBUG: Instructor QuizList - quizzes data:', quizzes);
    if (quizzes.length > 0) {
      quizzes.forEach((quiz, index) => {
        console.log(`🔍 Quiz ${index + 1}:`, {
          id: quiz.id,
          title: quiz.title,
          startTime: quiz.startTime,
          endTime: quiz.endTime,
          isScheduled: quiz.isScheduled,
          startTimeType: typeof quiz.startTime,
          endTimeType: typeof quiz.endTime
        });
      });
    }
  }, [quizzes]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const quizzesData = await quizAPI.getInstructorQuizzes();
      setQuizzes(quizzesData);
    } catch (err) {
      setError('Failed to fetch quizzes');
      console.error('Error fetching quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const coursesData = await courseAPI.getInstructorCourses();
      setCourses(coursesData);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleCreateQuiz = () => {
    fetchCourses();
    setShowCourseSelection(true);
  };

  const handleCourseSelect = (courseId) => {
    setShowCourseSelection(false);
    navigate(`/instructor/quizzes/create/${courseId}`);
  };

  const handleDeleteQuiz = async (quizId) => {
    setDeletingQuizId(quizId);
    try {
      await quizAPI.deleteQuiz(quizId);
      setQuizzes(quizzes.filter(quiz => quiz.id !== quizId));
      setShowDeleteModal(false);
      setQuizToDelete(null);
    } catch (error) {
      console.error('Quiz deletion failed:', error);
      alert('Failed to delete quiz. Please try again.');
    } finally {
      setDeletingQuizId(null);
    }
  };

  const confirmDelete = (quiz) => {
    setQuizToDelete(quiz);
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
            onClick={fetchQuizzes}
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
          <h1 className="text-2xl font-bold text-gray-900">My Quizzes</h1>
          <p className="text-gray-600 mt-1">Manage your course quizzes</p>
        </div>
        <button
          onClick={handleCreateQuiz}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create Quiz</span>
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes yet</h3>
            <p className="text-gray-600 mb-6">Create your first quiz to get started</p>
            <button
              onClick={handleCreateQuiz}
              className="btn-primary"
            >
              Create Your First Quiz
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="card-hover">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium text-gray-600">Quiz</span>
                </div>
                <div className="relative">
                  <button
                    onClick={() => confirmDelete(quiz)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {quiz.title}
                </h3>
                {(quiz.startTime || quiz.endTime) && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    <Calendar className="h-3 w-3 mr-1" />
                    Scheduled
                  </span>
                )}
              </div>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {quiz.description}
              </p>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>0 students</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{quiz.timeLimitMinutes || 30} min</span>
                  </div>
                </div>
              </div>

              {/* Scheduling Information */}
              {(() => {
                const hasStartTime = quiz.startTime;
                const hasEndTime = quiz.endTime;
                const shouldShow = hasStartTime || hasEndTime;
                
                console.log(`🔍 DEBUG: Instructor Quiz "${quiz.title}" scheduling info:`, {
                  hasStartTime,
                  hasEndTime,
                  shouldShow,
                  startTimeValue: quiz.startTime,
                  endTimeValue: quiz.endTime
                });
                
                return shouldShow ? (
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-800">Scheduled Quiz</span>
                    </div>
                    <div className="space-y-1 text-xs text-blue-700">
                      {hasStartTime && (
                        <div>Start: {formatQuizDate(quiz.startTime)}</div>
                      )}
                      {hasEndTime && (
                        <div>End: {formatQuizDate(quiz.endTime)}</div>
                      )}
                    </div>
                  </div>
                ) : null;
              })()}

              <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => navigate(`/instructor/quizzes/edit/${quiz.id}`)}
                  className="btn-secondary flex-1 flex items-center justify-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => navigate(`/instructor/quizzes/${quiz.id}/results`)}
                  className="btn-primary flex-1 flex items-center justify-center space-x-2"
                >
                  <FileText className="h-4 w-4" />
                  <span>Results</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && quizToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Quiz</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete <strong>"{quizToDelete.title}"</strong>? 
              This will remove the quiz and all associated results permanently.
            </p>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setQuizToDelete(null);
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteQuiz(quizToDelete.id)}
                disabled={deletingQuizId === quizToDelete.id}
                className="btn-danger flex items-center space-x-2"
              >
                {deletingQuizId === quizToDelete.id ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Quiz</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Course Selection Modal */}
      {showCourseSelection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Course</h3>
            <p className="text-sm text-gray-600 mb-6">Please select a course to create a quiz for.</p>
            {loadingCourses ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : courses.length === 0 ? (
              <p className="text-center text-gray-600">No courses found. Please add a course first.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {courses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => handleCourseSelect(course.id)}
                    className="btn-primary w-full"
                  >
                    {course.title}
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setShowCourseSelection(false)}
              className="btn-secondary mt-6 w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorQuizList; 