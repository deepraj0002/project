// Utility functions for course-related operations

/**
 * Determines if a course is completed based on multiple criteria
 * @param {Object} course - Course object from API
 * @returns {boolean} - True if course is completed
 */
export const isCourseCompleted = (course) => {
  // Check primary completion flag
  if (course.isCompleted === true) {
    return true;
  }
  
  // If isCompleted is explicitly false, respect that
  if (course.isCompleted === false) {
    return false;
  }
  
  // If isCompleted is undefined/null, use fallback logic
  if (course.isCompleted === undefined || course.isCompleted === null) {
    console.log(`🔧 Using fallback completion logic for course: ${course.title}`);
    
    // If progress is 100%, consider it completed
    if (course.progressPercentage === 100) {
      console.log(`✅ Course marked as completed due to 100% progress`);
      return true;
    }
    
    // If all quizzes are completed, consider it completed
    if (course.quizCount > 0 && course.completedQuizzesCount === course.quizCount) {
      console.log(`✅ Course marked as completed due to all quizzes completed`);
      return true;
    }
    
    // Otherwise, not completed
    return false;
  }
  
  return false;
};

/**
 * Process enrolled courses array to fix undefined isCompleted fields
 * @param {Array} courses - Array of course objects
 * @returns {Array} - Array with processed course objects
 */
export const processEnrolledCourses = (courses) => {
  return courses.map(course => {
    const processedCourse = { ...course };
    processedCourse.isCompleted = isCourseCompleted(processedCourse);
    return processedCourse;
  });
};

/**
 * Get course statistics from processed courses
 * @param {Array} courses - Array of processed course objects
 * @returns {Object} - Statistics object
 */
export const getCourseStatistics = (courses) => {
  const total = courses.length;
  const completed = courses.filter(course => course.isCompleted).length;
  const inProgress = total - completed;
  const totalQuizzes = courses.reduce((sum, course) => sum + (course.completedQuizzesCount || 0), 0);
  
  return {
    total,
    completed,
    inProgress,
    totalQuizzes
  };
};

/**
 * Safely format a date string, handling null/invalid dates gracefully
 * @param {string|null} dateString - Date string from API
 * @param {Object} options - Intl.DateTimeFormatOptions for formatting
 * @returns {string} - Formatted date string or "Not set" if invalid
 */
export const formatDateSafely = (dateString, options = {}) => {
  if (!dateString) {
    return "Not set";
  }
  
  try {
    const date = new Date(dateString);
    
    // Check if the date is valid
    if (isNaN(date.getTime())) {
      return "Invalid date";
    }
    
    // Default options for better formatting
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...options
    };
    
    return date.toLocaleString(undefined, defaultOptions);
  } catch (error) {
    console.error('Error formatting date:', error);
    return "Invalid date";
  }
};

/**
 * Format date for display in quiz tiles (shorter format)
 * @param {string|null} dateString - Date string from API
 * @returns {string} - Formatted date string
 */
export const formatQuizDate = (dateString) => {
  if (!dateString) {
    return "Not set";
  }
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return "Invalid date";
    }
    
    // Format: "Jan 15, 2025 at 2:30 PM"
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    console.error('Error formatting quiz date:', error);
    return "Invalid date";
  }
};
