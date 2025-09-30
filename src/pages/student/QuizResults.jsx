import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, CheckCircle, XCircle, Clock, Award, TrendingUp, BarChart3, RotateCcw } from 'lucide-react';
import { quizAPI } from '../../services/api';

const QuizResults = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const resultData = await quizAPI.getStudentQuizResult(resultId);
      setResult(resultData);
    } catch (err) {
      console.error('Error fetching result:', err);
      const errorMessage = err.response?.data || err.message || 'Failed to load quiz result';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (percentage) => {
    if (percentage >= 80) return <Award className="h-6 w-6 text-green-600" />;
    if (percentage >= 60) return <TrendingUp className="h-6 w-6 text-yellow-600" />;
    return <BarChart3 className="h-6 w-6 text-red-600" />;
  };

  const getScoreMessage = (percentage) => {
    if (percentage >= 90) return 'Excellent! Outstanding performance!';
    if (percentage >= 80) return 'Great job! Well done!';
    if (percentage >= 70) return 'Good work! Keep it up!';
    if (percentage >= 60) return 'Satisfactory. Room for improvement.';
    if (percentage >= 50) return 'Passing grade. Study more next time.';
    return 'Needs improvement. Review the material.';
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

  if (!result) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">Result not found</p>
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

  const percentage = result.percentage || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/student/quizzes')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FileText className="h-5 w-5" />
            <span>Back to Quizzes</span>
          </button>
        </div>
        <div className="text-sm text-gray-600">
          Submitted on {new Date(result.submittedAt).toLocaleDateString()}
        </div>
      </div>

      {/* Quiz Info */}
      <div className="card">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-primary-100 rounded-lg">
            <FileText className="h-8 w-8 text-primary-600" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{result.quizTitle}</h1>
            <p className="text-gray-600">Quiz Results</p>
          </div>
        </div>
      </div>

      {/* Score Summary */}
      <div className="card">
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            {getScoreIcon(percentage)}
          </div>
          
          <div className="mb-6">
            <div className={`text-6xl font-bold ${getScoreColor(percentage)} mb-2`}>
              {Math.round(percentage)}%
            </div>
            <p className="text-lg text-gray-600 mb-2">{getScoreMessage(percentage)}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-1">
                {result.correctAnswers}
              </div>
              <p className="text-sm text-gray-600">Correct Answers</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-600 mb-1">
                {result.totalQuestions}
              </div>
              <p className="text-sm text-gray-600">Total Questions</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600 mb-1">
                {result.totalQuestions - result.correctAnswers}
              </div>
              <p className="text-sm text-gray-600">Incorrect Answers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Breakdown */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Performance Breakdown</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="font-medium text-green-800">Correct Answers</span>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-green-600">{result.correctAnswers}</div>
              <div className="text-sm text-green-600">
                {Math.round((result.correctAnswers / result.totalQuestions) * 100)}%
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <XCircle className="h-5 w-5 text-red-600" />
              <span className="font-medium text-red-800">Incorrect Answers</span>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-red-600">
                {result.totalQuestions - result.correctAnswers}
              </div>
              <div className="text-sm text-red-600">
                {Math.round(((result.totalQuestions - result.correctAnswers) / result.totalQuestions) * 100)}%
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-blue-800">Time Taken</span>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-blue-600">
                {result.timeTaken ? `${Math.floor(result.timeTaken / 60)}:${(result.timeTaken % 60).toString().padStart(2, '0')}` : 'N/A'}
              </div>
              <div className="text-sm text-blue-600">Minutes:Seconds</div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Visualization</h3>
        
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Overall Score</span>
              <span className="text-sm text-gray-600">{Math.round(percentage)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full transition-all duration-500 ${
                  percentage >= 80 ? 'bg-green-500' : 
                  percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Accuracy</span>
                <span className="text-sm text-gray-600">
                  {Math.round((result.correctAnswers / result.totalQuestions) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(result.correctAnswers / result.totalQuestions) * 100}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Completion</span>
                <span className="text-sm text-gray-600">100%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="card">
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => navigate('/student/quizzes')}
            className="btn-secondary"
          >
            Back to Quizzes
          </button>
          <button
            onClick={() => navigate(`/student/quiz/${result.quizId}`)}
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake Quiz</span>
          </button>
          <button
            onClick={() => navigate('/student/quiz-results')}
            className="btn-primary"
          >
            View All Results
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizResults; 