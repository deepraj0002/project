import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { quizAPI } from '../../services/api';

export const fetchQuizzes = createAsyncThunk(
  'quizzes/fetchQuizzes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await quizAPI.getQuizzes();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch quizzes');
    }
  }
);

export const createQuiz = createAsyncThunk(
  'quizzes/createQuiz',
  async ({ courseId, quizData }, { rejectWithValue }) => {
    try {
      const response = await quizAPI.createQuiz(courseId, quizData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to create quiz');
    }
  }
);

export const submitQuiz = createAsyncThunk(
  'quizzes/submitQuiz',
  async ({ quizId, answers }, { rejectWithValue }) => {
    try {
      const response = await quizAPI.submitQuiz(quizId, answers);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to submit quiz');
    }
  }
);

const initialState = {
  quizzes: [],
  quizResults: [],
  currentQuiz: null,
  loading: false,
  error: null,
};

const quizSlice = createSlice({
  name: 'quizzes',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentQuiz: (state, action) => {
      state.currentQuiz = action.payload;
    },
    clearCurrentQuiz: (state) => {
      state.currentQuiz = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuizzes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuizzes.fulfilled, (state, action) => {
        state.loading = false;
        state.quizzes = action.payload;
      })
      .addCase(fetchQuizzes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createQuiz.fulfilled, (state, action) => {
        state.quizzes.push(action.payload);
      })
      .addCase(submitQuiz.fulfilled, (state, action) => {
        state.quizResults.push(action.payload);
        state.currentQuiz = null;
      });
  },
});

export const { clearError, setCurrentQuiz, clearCurrentQuiz } = quizSlice.actions;
export default quizSlice.reducer; 