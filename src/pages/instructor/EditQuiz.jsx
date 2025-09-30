import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { quizAPI } from '../../services/api';
import { FileText, Save, ArrowLeft, Loader, Plus, Trash2 } from 'lucide-react';

const schema = yup.object({
  title: yup.string().min(3, 'Title must be at least 3 characters').required('Title is required'),
  description: yup.string().min(10, 'Description must be at least 10 characters').required('Description is required'),
  timeLimitMinutes: yup.number().min(5, 'Time limit must be at least 5 minutes').max(180, 'Time limit cannot exceed 3 hours').required('Time limit is required'),
}).required();

const EditQuiz = () => {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      console.log('Fetching quiz with ID:', quizId);
      const quizData = await quizAPI.getQuizById(quizId);
      console.log('Quiz data received:', quizData);
      setQuiz(quizData);
      reset({
        title: quizData.title,
        description: quizData.description,
        timeLimitMinutes: quizData.timeLimitMinutes || 30,
      });
    } catch (err) {
      console.error('Error fetching quiz:', err);
      setError(err.response?.data?.message || 'Failed to fetch quiz');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      console.log('Submitting quiz update with data:', data);
      console.log('Current quiz questions:', quiz.questions);
      
      // Validate that questions have the correct structure
      const validatedQuestions = quiz.questions.map(q => ({
        id: q.id || null,
        question: q.question || '',
        optionA: q.optionA || '',
        optionB: q.optionB || '',
        optionC: q.optionC || '',
        optionD: q.optionD || '',
        correctOption: q.correctOption || 'A'
      }));
      
      // Validate that all required fields are present
      if (!data.title || !data.description || !data.timeLimitMinutes) {
        setError('Please fill in all required fields');
        setIsSubmitting(false);
        return;
      }
      
      // Validate that questions have content
      const invalidQuestions = validatedQuestions.filter(q => 
        !q.question.trim() || !q.optionA.trim() || !q.optionB.trim() || !q.optionC.trim() || !q.optionD.trim()
      );
      
      if (invalidQuestions.length > 0) {
        setError('Please fill in all question fields and options');
        setIsSubmitting(false);
        return;
      }
      
      const updatedQuiz = {
        title: data.title,
        description: data.description,
        timeLimitMinutes: data.timeLimitMinutes,
        questions: validatedQuestions,
      };
      
      console.log('Sending updated quiz:', updatedQuiz);
      console.log('Quiz ID:', quizId);
      console.log('Questions structure:', validatedQuestions);
      
      const response = await quizAPI.updateQuiz(quizId, updatedQuiz);
      console.log('Quiz update response:', response);
      console.log('Quiz updated successfully');
      navigate('/instructor/quizzes');
    } catch (error) {
      console.error('Quiz update failed:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      setError(error.response?.data?.message || 'Failed to update quiz. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addQuestion = () => {
    const newQuestion = {
      id: Date.now(),
      question: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctOption: 'A',
    };
    
    setQuiz(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion],
    }));
  };

  const updateQuestion = (index, field, value) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => 
        i === index ? { ...q, [field]: value } : q
      ),
    }));
  };

  const removeQuestion = (index) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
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
        <h1 className="text-2xl font-bold text-gray-900">Edit Quiz</h1>
      </div>

      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-primary-100 rounded-lg">
            <FileText className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Quiz Information</h2>
            <p className="text-sm text-gray-600">Update your quiz details and questions</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Quiz Title *
            </label>
            <input
              {...register('title')}
              type="text"
              className="input-field"
              placeholder="Enter quiz title"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Quiz Description *
            </label>
            <textarea
              {...register('description')}
              rows={4}
              className="input-field resize-none"
              placeholder="Describe what this quiz covers..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="timeLimitMinutes" className="block text-sm font-medium text-gray-700 mb-2">
              Time Limit (minutes) *
            </label>
            <input
              {...register('timeLimitMinutes')}
              type="number"
              min="5"
              max="180"
              className="input-field"
              placeholder="30"
            />
            {errors.timeLimitMinutes && (
              <p className="mt-1 text-sm text-red-600">{errors.timeLimitMinutes.message}</p>
            )}
          </div>

          {/* Questions Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Questions</h3>
              <button
                type="button"
                onClick={addQuestion}
                className="btn-secondary flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Question</span>
              </button>
            </div>

            {quiz.questions && quiz.questions.length > 0 ? (
              <div className="space-y-4">
                {quiz.questions.map((question, questionIndex) => (
                  <div key={question.id || questionIndex} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">Question {questionIndex + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeQuestion(questionIndex)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Question Text
                        </label>
                        <input
                          type="text"
                          value={question.question || ''}
                          onChange={(e) => updateQuestion(questionIndex, 'question', e.target.value)}
                          className="input-field"
                          placeholder="Enter your question..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Options
                        </label>
                        <div className="space-y-2">
                          {['A', 'B', 'C', 'D'].map((option) => (
                            <div key={option} className="flex items-center space-x-3">
                              <input
                                type="radio"
                                name={`correct-${questionIndex}`}
                                checked={question.correctOption === option}
                                onChange={() => updateQuestion(questionIndex, 'correctOption', option)}
                                className="text-primary-600"
                              />
                              <input
                                type="text"
                                value={question[`option${option}`] || ''}
                                onChange={(e) => updateQuestion(questionIndex, `option${option}`, e.target.value)}
                                className="input-field flex-1"
                                placeholder={`Option ${option}`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600">No questions added yet</p>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="btn-primary mt-2"
                >
                  Add Your First Question
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/instructor/quizzes')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Update Quiz</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditQuiz; 