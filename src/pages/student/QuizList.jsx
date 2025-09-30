import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchQuizzes } from '../../store/slices/quizSlice';
import { FileText, Clock, Award, Play, Calendar, AlertCircle, CheckCircle, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatQuizDate } from '../../utils/courseUtils';

const QuizList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { quizzes, loading, error } = useSelector((state) => state.quizzes);

  useEffect(() => {
    dispatch(fetchQuizzes());
  }, [dispatch]);

  // Debug: Log quiz data when it changes
  useEffect(() => {
    console.log('🔍 DEBUG: Student QuizList - quizzes data:', quizzes);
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
            onClick={() => dispatch(fetchQuizzes())}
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
          <h1 className="text-2xl font-bold text-gray-900">Available Quizzes</h1>
          <p className="text-gray-600 mt-1">Test your knowledge with these quizzes</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <FileText className="h-4 w-4" />
          <span>{quizzes.length} quizzes available</span>
        </div>
      </div>

      {quizzes.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes available</h3>
            <p className="text-gray-600">Check back later for new quizzes.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="card-hover">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium text-gray-600">Quiz</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Award className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-600">100 points</span>
                </div>
              </div>

              {/* Quiz Status */}
              {quiz.isCompleted && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-medium text-green-800">COMPLETED QUIZ</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-green-700">
                        Latest Score: {quiz.latestScore}%
                      </div>
                      <div className="text-xs text-green-600">
                        {quiz.attemptsCount} attempt{quiz.attemptsCount > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                  {quiz.lastAttemptDate && (
                    <div className="text-xs text-green-600 mt-1">
                      Last attempt: {new Date(quiz.lastAttemptDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              )}

              {/* Course Completion Status */}
              {quiz.isCourseCompleted && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Award className="h-5 w-5 text-blue-600" />
                    <span className="text-sm font-medium text-blue-800">COURSE COMPLETED</span>
                  </div>
                  <div className="text-xs text-blue-600 mt-1">
                    You have completed this course and have access to all quizzes.
                  </div>
                </div>
              )}

                      {/* Quiz Availability Status - Enhanced with time-based messages */}
        {!quiz.isCompleted && quiz.isAvailable === false && !quiz.isCourseCompleted && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-red-600" />
              <span className="text-sm font-medium text-red-800">QUIZ NOT AVAILABLE</span>
            </div>
            <div className="text-xs text-red-600 mt-1">
              {(() => {
                const now = new Date();
                const startTime = quiz.startTime ? new Date(quiz.startTime) : null;
                const endTime = quiz.endTime ? new Date(quiz.endTime) : null;
                
                if (startTime && now < startTime) {
                  const timeUntilStart = Math.ceil((startTime - now) / (1000 * 60)); // minutes
                  if (timeUntilStart > 60) {
                    const hoursUntilStart = Math.ceil(timeUntilStart / 60);
                    return `🔒 Quiz starts in ${hoursUntilStart} hour${hoursUntilStart > 1 ? 's' : ''}. Access will be available at ${formatQuizDate(quiz.startTime)}.`;
                  } else {
                    return `🔒 Quiz starts in ${timeUntilStart} minute${timeUntilStart > 1 ? 's' : ''}. Access will be available at ${formatQuizDate(quiz.startTime)}.`;
                  }
                } else if (endTime && now > endTime) {
                  const timeSinceEnd = Math.ceil((now - endTime) / (1000 * 60)); // minutes
                  if (timeSinceEnd > 60) {
                    const hoursSinceEnd = Math.ceil(timeSinceEnd / 60);
                    return `🔒 Quiz ended ${hoursSinceEnd} hour${hoursSinceEnd > 1 ? 's' : ''} ago. Submission window closed at ${formatQuizDate(quiz.endTime)}.`;
                  } else {
                    return `🔒 Quiz ended ${timeSinceEnd} minute${timeSinceEnd > 1 ? 's' : ''} ago. Submission window closed at ${formatQuizDate(quiz.endTime)}.`;
                  }
                } else {
                  return `🔒 This quiz has time restrictions. Check the schedule below.`;
                }
              })()}
            </div>
          </div>
        )}

              {/* Available Quiz Status */}
              {!quiz.isCompleted && quiz.isAvailable !== false && !quiz.isCourseCompleted && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-sm font-medium text-green-800">AVAILABLE NOW</span>
                  </div>
                  <div className="text-xs text-green-600 mt-1">
                    This quiz is currently available for you to take.
                  </div>
                </div>
              )}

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
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>{quiz.timeLimitMinutes || 30} minutes</span>
                </div>
                <div className="text-sm text-gray-600">
                  {quiz.questions?.length || 0} questions
                </div>
              </div>

              {/* Scheduling Information */}
              {(() => {
                const hasStartTime = quiz.startTime;
                const hasEndTime = quiz.endTime;
                const shouldShow = hasStartTime || hasEndTime;
                
                console.log(`🔍 DEBUG: Quiz "${quiz.title}" scheduling info:`, {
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

              <button
                onClick={() => {
                  // Check time restrictions before navigation
                  if (!quiz.isCompleted && quiz.isAvailable === false && !quiz.isCourseCompleted) {
                    const now = new Date();
                    const startTime = quiz.startTime ? new Date(quiz.startTime) : null;
                    const endTime = quiz.endTime ? new Date(quiz.endTime) : null;
                    
                    if (startTime && now < startTime) {
                      toast.error(`🔒 Quiz hasn't started yet. Please wait until ${formatQuizDate(quiz.startTime)}.`);
                      return;
                    } else if (endTime && now > endTime) {
                      toast.error(`🔒 Quiz has ended. Submission window closed at ${formatQuizDate(quiz.endTime)}.`);
                      return;
                    }
                  }
                  navigate(`/student/quiz/${quiz.id}`);
                }}
                disabled={!quiz.isCompleted && quiz.isAvailable === false && !quiz.isCourseCompleted && (() => {
                  const now = new Date();
                  const startTime = quiz.startTime ? new Date(quiz.startTime) : null;
                  const endTime = quiz.endTime ? new Date(quiz.endTime) : null;
                  return (startTime && now < startTime) || (endTime && now > endTime);
                })()}
                className={`w-full flex items-center justify-center space-x-2 ${
                  // Disabled state for time restrictions
                  (!quiz.isCompleted && quiz.isAvailable === false && !quiz.isCourseCompleted && (() => {
                    const now = new Date();
                    const startTime = quiz.startTime ? new Date(quiz.startTime) : null;
                    const endTime = quiz.endTime ? new Date(quiz.endTime) : null;
                    return (startTime && now < startTime) || (endTime && now > endTime);
                  })())
                    ? 'bg-gray-400 text-gray-200 px-4 py-2 rounded-lg font-medium cursor-not-allowed'
                    : quiz.isCompleted 
                    ? 'bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-colors' 
                    : quiz.isCourseCompleted
                    ? 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors'
                    : quiz.isAvailable === false
                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors'
                    : 'btn-primary'
                }`}
              >
                {(() => {
                  // Check if button should be disabled due to time restrictions
                  const isTimeRestricted = !quiz.isCompleted && quiz.isAvailable === false && !quiz.isCourseCompleted && (() => {
                    const now = new Date();
                    const startTime = quiz.startTime ? new Date(quiz.startTime) : null;
                    const endTime = quiz.endTime ? new Date(quiz.endTime) : null;
                    return (startTime && now < startTime) || (endTime && now > endTime);
                  })();
                  
                  if (isTimeRestricted) {
                    const now = new Date();
                    const startTime = quiz.startTime ? new Date(quiz.startTime) : null;
                    const endTime = quiz.endTime ? new Date(quiz.endTime) : null;
                    
                    if (startTime && now < startTime) {
                      return (
                        <>
                          <Clock className="h-4 w-4" />
                          <span>Quiz Locked</span>
                        </>
                      );
                    } else if (endTime && now > endTime) {
                      return (
                        <>
                          <Clock className="h-4 w-4" />
                          <span>Quiz Ended</span>
                        </>
                      );
                    }
                  }
                  
                  // Normal button states
                  if (quiz.isCompleted) {
                    return (
                      <>
                        <RotateCcw className="h-4 w-4" />
                        <span>Attempt Again</span>
                      </>
                    );
                  } else if (quiz.isCourseCompleted) {
                    return (
                      <>
                        <Award className="h-4 w-4" />
                        <span>Take Quiz</span>
                      </>
                    );
                  } else if (quiz.isAvailable === false) {
                    return (
                      <>
                        <Clock className="h-4 w-4" />
                        <span>Take Scheduled Quiz</span>
                      </>
                    );
                  } else {
                    return (
                      <>
                        <Play className="h-4 w-4" />
                        <span>Start Quiz</span>
                      </>
                    );
                  }
                })()}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizList; 