import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FileText, Save, ArrowLeft, Plus, Trash2, Edit3, X, Settings } from 'lucide-react';
import { quizAPI } from '../../services/api';

const schema = yup.object({
  title: yup.string().min(3, 'Title must be at least 3 characters').required('Title is required'),
  description: yup.string().min(10, 'Description must be at least 10 characters').required('Description is required'),
  timeLimitMinutes: yup.number().min(5, 'Time limit must be at least 5 minutes').max(180, 'Time limit cannot exceed 3 hours').required('Time limit is required'),
  startTime: yup.date().nullable().transform((curr, orig) => orig === "" ? null : curr),
  endTime: yup.date().nullable().transform((curr, orig) => orig === "" ? null : curr),
  isScheduled: yup.boolean(),
}).required();

const CreateQuiz = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Questions
  const [questions, setQuestions] = useState([]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState(null);

  // Error State
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Question functions
  const addQuestion = () => {
    setShowQuestionForm(true);
    setEditingQuestionIndex(null);
  };
  const editQuestion = (idx) => {
    setEditingQuestionIndex(idx);
    setShowQuestionForm(true);
  };
  const deleteQuestion = (idx) => {
    setQuestions(questions.filter((_, i) => i !== idx));
  };
  const saveQuestion = (qData) => {
    if (editingQuestionIndex !== null) {
      setQuestions(questions.map((q, i) => (i === editingQuestionIndex ? qData : q)));
    } else {
      setQuestions([...questions, qData]);
    }
    setEditingQuestionIndex(null);
    setShowQuestionForm(false);
  };
  const cancelQuestionForm = () => {
    setShowQuestionForm(false);
    setEditingQuestionIndex(null);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setFormError('');
    try {
      // Validation
      if (questions.length === 0) {
        setFormError('Please add at least one question.');
        setIsSubmitting(false);
        return;
      }
      // Validate all questions
      const hasInvalid = questions.some(q =>
        !q.text.trim() ||
        q.options.length !== 4 ||
        !q.options.every(opt => opt && opt.trim()) ||
        q.correctAnswer < 0 || q.correctAnswer > 3
      );
      if (hasInvalid) {
        setFormError('Please ensure all questions have text, four options filled, and a correct answer selected.');
        setIsSubmitting(false);
        return;
      }

      const convertedQuestions = questions.map(q => ({
        question: q.text,
        optionA: q.options[0],
        optionB: q.options[1],
        optionC: q.options[2],
        optionD: q.options[3],
        correctOption: ['A', 'B', 'C', 'D'][q.correctAnswer]
      }));

      // Prepare data for API
      // TIMEZONE FIX: Convert Date objects to datetime-local format strings
      // This preserves the local timezone (e.g., 9:00 AM stays 9:00 AM instead of becoming 3:30 AM UTC)
      const formatDateTimeLocal = (date) => {
        if (!date) return null;
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
      };

      const quizData = {
        title: data.title,
        description: data.description,
        timeLimitMinutes: Number(data.timeLimitMinutes),
        isScheduled: !!data.isScheduled,
        startTime: data.isScheduled && data.startTime ? formatDateTimeLocal(data.startTime) : null,
        endTime: data.isScheduled && data.endTime ? formatDateTimeLocal(data.endTime) : null,
        questions: convertedQuestions
      };
      console.log("Quiz Submit Data: ", quizData);

      const createdQuiz = await quizAPI.createQuiz(courseId, quizData);
      console.log('Quiz created successfully:', createdQuiz);

      navigate('/instructor/quizzes');
    } catch (error) {
      setFormError(error.message || 'Failed to create quiz. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/instructor/quizzes')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Quizzes</span>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Create Quiz</h1>
      </div>

      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-primary-100 rounded-lg">
            <FileText className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Quiz Information</h2>
            <p className="text-sm text-gray-600">Create a new quiz for your course</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quiz Title *</label>
            <input {...register('title')} type="text" className="input-field" placeholder="Enter quiz title" />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quiz Description *</label>
            <textarea {...register('description')} rows={4} className="input-field resize-none" placeholder="Describe what this quiz covers..." />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (minutes) *</label>
            <input {...register('timeLimitMinutes')} type="number" min="5" max="180" className="input-field" placeholder="30" />
            {errors.timeLimitMinutes && <p className="mt-1 text-sm text-red-600">{errors.timeLimitMinutes.message}</p>}
          </div>
          {/* Scheduling */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Settings className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Quiz Scheduling</h3>
                <p className="text-sm text-gray-600">Set when students can take this quiz</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <input {...register('isScheduled')} type="checkbox" id="isScheduled" className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                <label htmlFor="isScheduled" className="text-sm font-medium text-gray-700">
                  Schedule this quiz for specific times
                </label>
              </div>
              {watch('isScheduled') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Time *</label>
                    <input {...register('startTime')} type="datetime-local" className="input-field" />
                    {errors.startTime && <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Time *</label>
                    <input {...register('endTime')} type="datetime-local" className="input-field" />
                    {errors.endTime && <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* Error message */}
          {formError && <div className="text-red-600 font-semibold text-center py-2">{formError}</div>}

          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button type="button" onClick={() => navigate('/instructor/quizzes')} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center space-x-2">
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Create Quiz</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Questions Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FileText className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Quiz Questions</h2>
              <p className="text-sm text-gray-600">
                {questions.length} question{questions.length !== 1 ? 's' : ''} added
              </p>
            </div>
          </div>
          <button type="button" onClick={addQuestion} className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Question</span>
          </button>
        </div>

        {/* Questions List */}
        {questions.length > 0 && (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 mb-2">
                      Question {index + 1}: {question.text}
                    </h3>
                    <div className="space-y-2">
                      {question.options.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center space-x-2">
                          <input type="radio" checked={optionIndex === question.correctAnswer} disabled className="text-primary-600" />
                          <span className={`text-sm ${optionIndex === question.correctAnswer ? 'text-green-600 font-medium' : 'text-gray-600'}`}>
                            {option}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button type="button" onClick={() => editQuestion(index)} className="text-blue-600 hover:text-blue-800">
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => deleteQuestion(index)} className="text-red-600 hover:text-red-800">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {questions.length === 0 && (
          <div className="text-center py-8">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No questions added yet</h3>
            <p className="text-gray-600">Click "Add Question" to start building your quiz</p>
          </div>
        )}
      </div>

      {/* Question Form Modal */}
      {showQuestionForm && (
        <QuestionForm
          onSave={saveQuestion}
          onCancel={cancelQuestionForm}
          editingQuestion={editingQuestionIndex !== null ? questions[editingQuestionIndex] : null}
        />
      )}

      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="p-1 bg-blue-100 rounded">
            <FileText className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 mb-1">Quiz Creation Tips</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Create clear, concise questions that test understanding</li>
              <li>• Set appropriate time limits based on question complexity</li>
              <li>• You can add questions after creating the quiz</li>
              <li>• Students will see the quiz once it's published</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Question Modal ---
const QuestionForm = ({ onSave, onCancel, editingQuestion }) => {
  const [questionData, setQuestionData] = useState({
    text: editingQuestion?.text || '',
    options: editingQuestion?.options || ['', '', '', ''],
    correctAnswer: editingQuestion?.correctAnswer ?? 0,
  });

  // To ensure exactly 4 options always
  const setOptionValue = (index, value) => {
    const newOptions = [...questionData.options];
    newOptions[index] = value;
    setQuestionData({ ...questionData, options: newOptions });
  };

  const handleRadioChange = (index) => {
    setQuestionData({ ...questionData, correctAnswer: index });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      questionData.text.trim() &&
      questionData.options.length === 4 &&
      questionData.options.every((opt) => opt.trim())
    ) {
      onSave(questionData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingQuestion ? 'Edit Question' : 'Add Question'}
          </h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Question Text *</label>
            <textarea
              value={questionData.text}
              onChange={(e) => setQuestionData({ ...questionData, text: e.target.value })}
              rows={3}
              className="input-field resize-none"
              placeholder="Enter your question..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Options *</label>
            <div className="space-y-3">
              {questionData.options.map((option, idx) => (
                <div key={idx} className="flex items-center space-x-3">
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={questionData.correctAnswer === idx}
                    onChange={() => handleRadioChange(idx)}
                    className="text-primary-600"
                  />
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => setOptionValue(idx, e.target.value)}
                    className="input-field flex-1"
                    placeholder={`Option ${idx + 1}`}
                    required
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingQuestion ? 'Update Question' : 'Add Question'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateQuiz;
