import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { quizAPI } from '../../services/api';
import { FileText, ArrowLeft, Users, Clock, CheckCircle, XCircle, TrendingUp } from 'lucide-react';

const QuizResults = () => {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchQuizAndResults();
  }, [quizId]);

  const fetchQuizAndResults = async () => {
    try {
      setLoading(true);
      const [quizData, resultsData] = await Promise.all([
        quizAPI.getQuizById(quizId),
        quizAPI.getQuizResults(quizId)
      ]);
      setQuiz(quizData);
      setResults(resultsData);
    } catch (err) {
      setError('Failed to fetch quiz results');
      console.error('Error fetching quiz results:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateAverageScore = () => {
    if (results.length === 0) return 0;
    const totalScore = results.reduce((sum, result) => sum + result.score, 0);
    return Math.round((totalScore / results.length) * 100) / 100;
  };

  const calculatePassRate = () => {
    if (results.length === 0) return 0;
    const passingResults = results.filter(result => result.score >= 60);
    return Math.round((passingResults.length / results.length) * 100);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (score) => {
    if (score >= 80) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (score >= 60) return <CheckCircle className="h-4 w-4 text-yellow-600" />;
    return <XCircle className="h-4 w-4 text-red-600" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error || 'Quiz not found'}</p>
          <button
            onClick={() => navigate('/instructor/quizzes')}
            className="btn-primary"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/instructor/quizzes')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Quizzes</span>
          </button>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Quiz Results</h1>
      </div>

      {/* Quiz Info */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-primary-100 rounded-lg">
            <FileText className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{quiz.title}</h2>
            <p className="text-sm text-gray-600">{quiz.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">Total Attempts</span>
            </div>
            <p className="text-2xl font-bold text-blue-900 mt-1">{results.length}</p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-green-900">Average Score</span>
            </div>
            <p className="text-2xl font-bold text-green-900 mt-1">{calculateAverageScore()}%</p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-900">Pass Rate</span>
            </div>
            <p className="text-2xl font-bold text-yellow-900 mt-1">{calculatePassRate()}%</p>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Student Results</h3>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>Time Limit: {quiz.timeLimitMinutes} minutes</span>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No results yet</h3>
            <p className="text-gray-600">Students haven't taken this quiz yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time Taken
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completed At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((result) => (
                  <tr key={result.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-600">
                              {result.studentName?.charAt(0)?.toUpperCase() || 'S'}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {result.studentName || 'Unknown Student'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {result.studentEmail || 'No email'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getScoreIcon(result.score)}
                        <span className={`text-sm font-medium ${getScoreColor(result.score)}`}>
                          {result.score}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.timeTakenMinutes || 0} min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(result.completedAt).toLocaleDateString()} {new Date(result.completedAt).toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        result.score >= 60 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {result.score >= 60 ? 'Passed' : 'Failed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Performance Insights */}
      {results.length > 0 && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <div className="p-1 bg-blue-100 rounded">
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-blue-900 mb-1">Performance Insights</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• {results.length} student{results.length !== 1 ? 's have' : ' has'} attempted this quiz</li>
                <li>• Average completion time: {Math.round(results.reduce((sum, r) => sum + (r.timeTakenMinutes || 0), 0) / results.length)} minutes</li>
                <li>• {results.filter(r => r.score >= 80).length} student{results.filter(r => r.score >= 80).length !== 1 ? 's' : ''} achieved excellent scores (80%+)</li>
                <li>• {results.filter(r => r.score < 60).length} student{results.filter(r => r.score < 60).length !== 1 ? 's' : ''} may need additional support</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizResults; 