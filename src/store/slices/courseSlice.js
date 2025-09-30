import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { courseAPI } from '../../services/api';

export const fetchCourses = createAsyncThunk(
  'courses/fetchCourses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await courseAPI.getCourses();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch courses');
    }
  }
);

export const fetchInstructorCourses = createAsyncThunk(
  'courses/fetchInstructorCourses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await courseAPI.getInstructorCourses();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch instructor courses');
    }
  }
);

export const createCourse = createAsyncThunk(
  'courses/createCourse',
  async (courseData, { rejectWithValue }) => {
    try {
      const response = await courseAPI.createCourse(courseData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to create course');
    }
  }
);

export const updateCourse = createAsyncThunk(
  'courses/updateCourse',
  async ({ courseId, courseData }, { rejectWithValue }) => {
    try {
      const response = await courseAPI.updateCourse(courseId, courseData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to update course');
    }
  }
);

export const deleteCourse = createAsyncThunk(
  'courses/deleteCourse',
  async (courseId, { rejectWithValue }) => {
    try {
      await courseAPI.deleteCourse(courseId);
      return courseId;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to delete course');
    }
  }
);

export const enrollInCourse = createAsyncThunk(
  'courses/enrollInCourse',
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await courseAPI.enrollInCourse(courseId);
      return { courseId, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to enroll in course');
    }
  }
);

export const unenrollFromCourse = createAsyncThunk(
  'courses/unenrollFromCourse',
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await courseAPI.unenrollFromCourse(courseId);
      return { courseId, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to unenroll from course');
    }
  }
);

export const fetchEnrolledCourses = createAsyncThunk(
  'courses/fetchEnrolledCourses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await courseAPI.getEnrolledCourses();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch enrolled courses');
    }
  }
);

export const fetchCompletedCourses = createAsyncThunk(
  'courses/fetchCompletedCourses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await courseAPI.getCompletedCourses();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch completed courses');
    }
  }
);

export const markCourseAsCompleted = createAsyncThunk(
  'courses/markCourseAsCompleted',
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await courseAPI.markCourseAsCompleted(courseId);
      return { courseId, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to mark course as completed');
    }
  }
);

export const updateCourseProgress = createAsyncThunk(
  'courses/updateCourseProgress',
  async ({ courseId, progressPercentage }, { rejectWithValue }) => {
    try {
      const response = await courseAPI.updateCourseProgress(courseId, progressPercentage);
      return { courseId, progressPercentage, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to update course progress');
    }
  }
);

export const fetchCourseStats = createAsyncThunk(
  'courses/fetchCourseStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await courseAPI.getCourseStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch course stats');
    }
  }
);

const initialState = {
  courses: [],
  enrolledCourses: [],
  loading: false,
  error: null,
};

const courseSlice = createSlice({
  name: 'courses',
  initialState: {
    courses: [],
    enrolledCourses: [],
    completedCourses: [],
    courseStats: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch courses
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.courses = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch instructor courses
      .addCase(fetchInstructorCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInstructorCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload;
      })
      .addCase(fetchInstructorCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create course
      .addCase(createCourse.fulfilled, (state, action) => {
        state.courses.push(action.payload);
        state.error = null;
      })
      .addCase(createCourse.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Update course
      .addCase(updateCourse.fulfilled, (state, action) => {
        const index = state.courses.findIndex(course => course.id === action.payload.id);
        if (index !== -1) {
          state.courses[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateCourse.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete course
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.courses = state.courses.filter(course => course.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteCourse.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Enroll in course
      .addCase(enrollInCourse.fulfilled, (state, action) => {
        state.error = null;
      })
      .addCase(enrollInCourse.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Unenroll from course
      .addCase(unenrollFromCourse.fulfilled, (state, action) => {
        state.error = null;
      })
      .addCase(unenrollFromCourse.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Fetch enrolled courses
      .addCase(fetchEnrolledCourses.fulfilled, (state, action) => {
        state.enrolledCourses = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchEnrolledCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch completed courses
      .addCase(fetchCompletedCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompletedCourses.fulfilled, (state, action) => {
        state.completedCourses = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchCompletedCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Mark course as completed
      .addCase(markCourseAsCompleted.fulfilled, (state, action) => {
        state.error = null;
      })
      .addCase(markCourseAsCompleted.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Update course progress
      .addCase(updateCourseProgress.fulfilled, (state, action) => {
        state.error = null;
      })
      .addCase(updateCourseProgress.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Fetch course stats
      .addCase(fetchCourseStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourseStats.fulfilled, (state, action) => {
        state.courseStats = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchCourseStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = courseSlice.actions;
export default courseSlice.reducer; 