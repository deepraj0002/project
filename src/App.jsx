import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { loadUser, checkTokenExpiration } from './store/slices/authSlice';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layout Components
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Auth Components
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Student Components
import StudentDashboard from './pages/student/Dashboard';
import CourseList from './pages/student/CourseList';
import EnrolledCourses from './pages/student/EnrolledCourses';
import CourseDetail from './pages/student/CourseDetail';
import QuizList from './pages/student/QuizList';
import TakeQuiz from './pages/student/TakeQuiz';
import QuizResults from './pages/student/QuizResults';
import QuizResultsList from './pages/student/QuizResultsList';


// Instructor Components
import InstructorDashboard from './pages/instructor/Dashboard';
import InstructorCourseList from './pages/instructor/CourseList';
import CreateCourse from './pages/instructor/CreateCourse';
import EditCourse from './pages/instructor/EditCourse';
import CreateQuiz from './pages/instructor/CreateQuiz';
import EditQuiz from './pages/instructor/EditQuiz';
import InstructorQuizList from './pages/instructor/QuizList';
import InstructorQuizResults from './pages/instructor/QuizResults';

// Admin Components
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import CourseManagement from './pages/admin/CourseManagement';
import QuizManagement from './pages/admin/QuizManagement';

// Common Components
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ChangePassword from './pages/ChangePassword';

function AppContent() {
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  // Check token expiration on app startup
  useEffect(() => {
    dispatch(checkTokenExpiration());
  }, [dispatch]);

  // Load user data on app startup
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !user) {
      dispatch(loadUser());
    }
  }, [dispatch, user]);

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    
    switch (user?.role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'INSTRUCTOR':
        return '/instructor/dashboard';
      case 'STUDENT':
        return '/student/dashboard';
      default:
        return '/login';
    }
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Password Change Route - Protected for all authenticated users with Layout */}
        <Route path="/change-password" element={<ProtectedRoute allowedRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN']} />}>
          <Route element={<Layout />}>
            <Route index element={<ChangePassword />} />
          </Route>
        </Route>

        {/* Student Routes */}
        <Route path="/student" element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
          <Route element={<Layout />}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="courses" element={<CourseList />} />
            <Route path="courses/:courseId" element={<CourseDetail />} />
            <Route path="enrolled-courses" element={<EnrolledCourses />} />
            <Route path="quizzes" element={<QuizList />} />
            <Route path="quiz/:quizId" element={<TakeQuiz />} />
            <Route path="quiz-results" element={<QuizResultsList />} />  
            <Route path="quiz-results/:resultId" element={<QuizResults />} />
          </Route>
        </Route>

        {/* Instructor Routes */}
        <Route path="/instructor" element={<ProtectedRoute allowedRoles={['INSTRUCTOR']} />}>
          <Route element={<Layout />}>
            <Route path="dashboard" element={<InstructorDashboard />} />
            <Route path="courses" element={<InstructorCourseList />} />
            <Route path="courses/create" element={<CreateCourse />} />
            <Route path="courses/edit/:courseId" element={<EditCourse />} />
            <Route path="quizzes" element={<InstructorQuizList />} />
            <Route path="quizzes/create/:courseId" element={<CreateQuiz />} />
            <Route path="quizzes/edit/:quizId" element={<EditQuiz />} />
            <Route path="quizzes/:quizId/results" element={<InstructorQuizResults />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<Layout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="courses" element={<CourseManagement />} />
            <Route path="quizzes" element={<QuizManagement />} />
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App; 