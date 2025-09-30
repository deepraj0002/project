import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertCircle, ArrowLeft, ArrowRight, Play, Pause } from 'lucide-react';
import { quizAPI } from '../../services/api';
import { toast } from 'react-toastify';

const TakeQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const timerRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (quiz && quiz.timeLimitMinutes) {
      setTimeLeft(quiz.timeLimitMinutes * 60); // Convert to seconds
      setIsTimerRunning(true);
    }
  }, [quiz]);

  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTimerRunning, timeLeft]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const quizData = await quizAPI.getStudentQuizById(quizId);
      console.log('Quiz data received:', quizData);
      console.log('Quiz questions count:', quizData.questions?.length || 0);
      setQuiz(quizData);
    } catch (err) {
      console.error('Error fetching quiz:', err);
      
      // Handle time-based access errors
      if (err.response?.status === 400 || err.response?.status === 500) {
        const errorMessage = err.response?.data || err.message;
        
        // Check for specific time-based error messages
        if (typeof errorMessage === 'string') {
          if (errorMessage.includes("hasn't started yet")) {
            const timeMatch = errorMessage.match(/until (.+)/);
            const startTime = timeMatch ? timeMatch[1] : 'the scheduled time';
            setError(`🔒 Quiz Access Denied: This quiz hasn't started yet. Please wait until ${startTime}.`);
          } else if (errorMessage.includes("has ended") || errorMessage.includes("closed")) {
            const timeMatch = errorMessage.match(/at (.+)/);
            const endTime = timeMatch ? timeMatch[1] : 'the deadline';
            setError(`🔒 Quiz Access Denied: This quiz has ended. The submission window closed at ${endTime}.`);
          } else {
            setError(`🔒 Quiz Access Denied: ${errorMessage}`);
          }
        } else {
          setError('🔒 Quiz Access Denied: You cannot access this quiz at this time.');
        }
      } else {
        const errorMessage = err.response?.data || err.message || 'Failed to load quiz';
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSubmit = async () => {
    setIsTimerRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    await submitQuiz();
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (questionId, selectedOption) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: selectedOption
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleQuestionJump = (index) => {
    setCurrentQuestionIndex(index);
  };

  const submitQuiz = async () => {
    try {
      setIsSubmitting(true);
      
      // Log the answers object
      console.log('Current answers object:', answers);
      
      const submission = {
        answers: Object.entries(answers).map(([questionId, selectedOption]) => {
          // Ensure questionId is properly converted to integer
          const parsedQuestionId = parseInt(questionId);
          console.log(`Converting questionId: "${questionId}" to ${parsedQuestionId}`);
          return {
            questionId: parsedQuestionId,
            selectedOption
          };
        })
      };

      console.log('Submitting quiz with data:', submission);
      console.log('Submission answers count:', submission.answers.length);
      
      const result = await quizAPI.submitQuiz(quizId, submission);
      console.log('Quiz submitted successfully:', result);
      
      toast.success('Quiz submitted successfully!');
      // Navigate to results page
      navigate(`/student/quiz-results/${result.id}`);
    } catch (error) {
      console.error('Quiz submission failed:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      
      // Handle time-based submission errors
      if (error.response?.status === 400 || error.response?.status === 500) {
        const errorMessage = error.response?.data || error.message;
        
        if (typeof errorMessage === 'string') {
          if (errorMessage.includes("not allowed") || errorMessage.includes("starts at")) {
            const timeMatch = errorMessage.match(/starts at (.+)/);
            const startTime = timeMatch ? timeMatch[1] : 'the scheduled time';
            toast.error(`🔒 Submission Denied: Quiz hasn't started yet. Wait until ${startTime}.`);
          } else if (errorMessage.includes("closed") || errorMessage.includes("ended at")) {
            const timeMatch = errorMessage.match(/ended at (.+)/);
            const endTime = timeMatch ? timeMatch[1] : 'the deadline';
            toast.error(`🔒 Submission Denied: Quiz has ended. Submission window closed at ${endTime}.`);
          } else {
            toast.error(`🔒 Submission Denied: ${errorMessage}`);
          }
        } else {
          toast.error('🔒 Submission Denied: Quiz is not available for submission at this time.');
        }
      } else {
        const errorMessage = error.response?.data || error.message || 'Failed to submit quiz. Please try again.';
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitQuiz = () => {
    setShowConfirmSubmit(true);
  };

  const confirmSubmit = async () => {
    setShowConfirmSubmit(false);
    await submitQuiz();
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
            onClick={() => navigate('/student/quizzes')}
            className="btn-primary"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">Quiz not found</p>
          <button
            onClick={() => navigate('/student/quizzes')}
            className="btn-primary"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const answeredQuestions = Object.keys(answers).length;
  const totalQuestions = quiz.questions.length;
  const progress = (answeredQuestions / totalQuestions) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/student/quizzes')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Quizzes</span>
          </button>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-yellow-100 px-3 py-1 rounded-full">
            <Clock className="h-4 w-4 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">
              {formatTime(timeLeft)}
            </span>
          </div>
          <div className="text-sm text-gray-600">
            {answeredQuestions}/{totalQuestions} answered
          </div>
        </div>
      </div>

      {/* Quiz Info */}
      <div className="card">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-primary-100 rounded-lg">
            <FileText className="h-8 w-8 text-primary-600" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
            <p className="text-gray-600 mb-4">{quiz.description}</p>
            
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>Time Limit: {quiz.timeLimitMinutes} minutes</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>{totalQuestions} questions</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card">
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question Navigation */}
        <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
          {quiz.questions.map((question, index) => (
            <button
              key={question.id}
              onClick={() => handleQuestionJump(index)}
              className={`p-2 text-xs rounded border transition-colors ${
                index === currentQuestionIndex
                  ? 'bg-primary-600 text-white border-primary-600'
                  : answers[question.id]
                  ? 'bg-green-100 text-green-800 border-green-300'
                  : 'bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Current Question */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </h2>
          <div className="flex items-center space-x-2">
            {answers[currentQuestion.id] && (
              <CheckCircle className="h-5 w-5 text-green-500" />
            )}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {currentQuestion.question}
          </h3>

          <div className="space-y-3">
            {['A', 'B', 'C', 'D'].map((option) => {
              const optionText = currentQuestion[`option${option}`];
              const isSelected = answers[currentQuestion.id] === option;
              
              return (
                <label
                  key={option}
                  className={`flex items-center space-x-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option}
                    checked={isSelected}
                    onChange={() => handleAnswerSelect(currentQuestion.id, option)}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <span className="font-medium text-gray-700">{option}.</span>
                  <span className="text-gray-900">{optionText}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <button
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center space-x-3">
            {currentQuestionIndex < totalQuestions - 1 ? (
              <button
                onClick={handleNextQuestion}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                disabled={isSubmitting}
                className="btn-primary flex items-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Submit Quiz</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Timer Warning */}
      {timeLeft <= 300 && timeLeft > 0 && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-5 w-5 text-yellow-600" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">Time Running Out!</h3>
              <p className="text-sm text-yellow-700">
                You have {formatTime(timeLeft)} remaining. Please submit your quiz soon.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Submit Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Submit Quiz</h3>
                <p className="text-sm text-gray-600">Are you sure you want to submit?</p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-700 mb-3">
                You have answered <strong>{answeredQuestions}</strong> out of <strong>{totalQuestions}</strong> questions.
              </p>
              {answeredQuestions < totalQuestions && (
                <p className="text-yellow-700 text-sm">
                  ⚠️ You have {totalQuestions - answeredQuestions} unanswered questions.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="btn-secondary"
              >
                Continue Quiz
              </button>
              <button
                onClick={confirmSubmit}
                className="btn-primary"
              >
                Submit Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TakeQuiz; 