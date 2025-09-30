import { useEffect, useState } from "react";
import { quizAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { RotateCcw } from "lucide-react";

const QuizResultsList = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchResults() {
      try {
        const data = await quizAPI.getStudentQuizResults();
        setResults(data);
      } catch (err) {
        console.error('Error fetching quiz results:', err);
        const errorMessage = err.response?.data || err.message || 'Failed to fetch results.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    }
    fetchResults();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!results.length) return <div>No results found.</div>;

  // Group results by quizId for attempts and show latest attempt per quiz
  const grouped = results.reduce((acc, res) => {
    if (!acc[res.quizId]) acc[res.quizId] = [];
    acc[res.quizId].push(res);
    return acc;
  }, {});
  const quizzes = Object.values(grouped).map(attempts => {
    // Sort attempts by submittedAt descending
    attempts.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    return {
      ...attempts[0], // latest attempt
      attemptsCount: attempts.length,
    };
  });

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Quiz Results</h1>
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Quiz</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Score</th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Attempts</th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Last Attempt</th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {quizzes.map((quiz) => (
              <tr key={quiz.quizId} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{quiz.quizTitle}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-700">{quiz.courseTitle || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-center font-semibold text-purple-700">{Math.round(quiz.percentage)}%</td>
                <td className="px-6 py-4 whitespace-nowrap text-center">{quiz.attemptsCount}</td>
                <td className="px-6 py-4 whitespace-nowrap text-center">{new Date(quiz.submittedAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <button
                      className="btn-primary px-3 py-1 text-sm"
                      onClick={() => navigate(`/student/quiz-results/${quiz.id}`)}
                    >
                      View
                    </button>
                    <button
                      className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 text-sm rounded-lg font-medium transition-colors flex items-center space-x-1"
                      onClick={() => navigate(`/student/quiz/${quiz.quizId}`)}
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Retake</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default QuizResultsList;
