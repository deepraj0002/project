# SkillSphere Java Frontend - Complete Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [File Structure](#file-structure)
4. [Features & Functionality](#features--functionality)
5. [API Integration](#api-integration)
6. [Setup & Deployment](#setup--deployment)

---

## 🎯 Project Overview

**SkillSphere Frontend** is a modern React application providing a comprehensive Learning Management System (LMS) interface with:

- **Role-Based UI** for Students, Instructors, and Admins
- **Interactive Course Management** with media support
- **Advanced Quiz System** with real-time feedback
- **Responsive Design** for all devices
- **Redux State Management** with JWT authentication
- **Modern UI/UX** with Tailwind CSS

---

## 🛠️ Technology Stack

### Core Framework
- **React 19.1.0** - Main frontend framework
- **Vite 7.0.4** - Build tool and dev server
- **React Router DOM 7.7.1** - Client-side routing

### State Management
- **Redux Toolkit 2.8.2** - State management
- **React Redux 9.2.0** - React bindings

### UI & Styling
- **Tailwind CSS 3.4.17** - Utility-first CSS
- **Lucide React 0.536.0** - Icon library
- **React Toastify 11.0.5** - Notifications

### Form & HTTP
- **React Hook Form 7.61.1** - Form management
- **Yup 1.6.1** - Schema validation
- **Axios 1.11.0** - HTTP client

---

## 📁 File Structure

```
frontend/
├── public/
│   ├── default-course.png
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── auth/ProtectedRoute.jsx
│   │   ├── layout/Layout.jsx
│   │   ├── LearningContentViewer.jsx
│   │   └── TestConnection.jsx
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── CourseManagement.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── QuizManagement.jsx
│   │   │   └── UserManagement.jsx
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── instructor/
│   │   │   ├── CourseList.jsx
│   │   │   ├── CourseStats.jsx
│   │   │   ├── CreateCourse.jsx
│   │   │   ├── CreateQuiz.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EditCourse.jsx
│   │   │   ├── EditQuiz.jsx
│   │   │   ├── QuizList.jsx
│   │   │   └── QuizResults.jsx
│   │   ├── student/
│   │   │   ├── CompletedCourses.jsx
│   │   │   ├── CourseDetail.jsx
│   │   │   ├── CourseList.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EnrolledCourses.jsx
│   │   │   ├── QuizList.jsx
│   │   │   ├── QuizResults.jsx
│   │   │   ├── QuizResultsList.jsx
│   │   │   └── TakeQuiz.jsx
│   │   ├── Home.jsx
│   │   └── NotFound.jsx
│   ├── services/api.js
│   ├── store/
│   │   ├── slices/
│   │   │   ├── authSlice.js
│   │   │   ├── courseSlice.js
│   │   │   ├── quizSlice.js
│   │   │   └── uiSlice.js
│   │   └── index.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── package.json
├── vite.config.js
├── tailwind.config.js
└── index.html
```

---

## ⚡ Features & Functionality

### 1. Authentication & Authorization
- **JWT Token Management** with automatic refresh
- **Role-Based Access Control** (STUDENT, INSTRUCTOR, ADMIN)
- **Protected Routes** with automatic redirects
- **Session Management** with token expiration handling

### 2. Student Features
- **Course Discovery** with search and filtering
- **Course Enrollment** with one-click enrollment
- **Progress Tracking** with visual indicators
- **Quiz Taking** with timer and auto-save
- **Results Review** with detailed analysis
- **Media Content** viewing (videos, PDFs, images)

### 3. Instructor Features
- **Course Creation** with multi-step wizard
- **Content Management** with file upload
- **Quiz Creation** with question builder
- **Student Analytics** with performance metrics
- **Media Library** with course content organization

### 4. Admin Features
- **User Management** with role assignment
- **Platform Statistics** with system overview
- **Content Management** for courses and quizzes
- **System Monitoring** with health checks

### 5. Dashboard & Analytics
- **Student Dashboard**: Progress tracking, recent activities
- **Instructor Dashboard**: Course stats, student performance
- **Admin Dashboard**: Platform overview, user analytics

### 6. Media Management
- **File Upload** with drag & drop
- **Multi-format Support** (videos, PDFs, images, documents)
- **Media Viewer** with integrated players
- **File Organization** by course

---

## 🔌 API Integration

### API Configuration
```javascript
const API_BASE_URL = '/api';
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// JWT Token Interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Token refresh

#### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/instructor/courses` - Create course
- `PUT /api/instructor/courses/:id` - Update course
- `DELETE /api/instructor/courses/:id` - Delete course
- `POST /api/student/courses/:id/enroll` - Enroll in course
- `GET /api/student/enrolled-courses` - Get enrolled courses
- `GET /api/student/completed-courses` - Get completed courses

#### Quizzes
- `GET /api/student/quizzes` - Get available quizzes
- `POST /api/instructor/quizzes/course/:courseId` - Create quiz
- `PUT /api/instructor/quizzes/:id` - Update quiz
- `DELETE /api/instructor/quizzes/:id` - Delete quiz
- `POST /api/student/quizzes/:id/submit` - Submit quiz
- `GET /api/student/quiz-results` - Get quiz results
- `GET /api/instructor/quizzes/:id/results` - Get quiz results (instructor)

#### Media
- `POST /api/instructor/media/upload/:courseId` - Upload media
- `GET /api/instructor/media/course/:courseId` - Get course media
- `DELETE /api/instructor/media/delete/:mediaId` - Delete media

#### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `PUT /api/admin/users/:id/ban` - Ban user
- `PUT /api/admin/users/:id/unban` - Unban user
- `GET /api/admin/stats` - Get platform statistics

---

## 🚀 Setup & Deployment

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Local Development
```bash
# Clone repository
git clone <repository-url>
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

### Environment Variables
```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_APP_NAME=SkillSphere
VITE_DEBUG=true
```

### Build & Deploy
```bash
# Build for production
npm run build

# Deploy to static hosting
npm run deploy
```

### Configuration Files

#### Vite Config (vite.config.js)
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
```

#### Tailwind Config (tailwind.config.js)
```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
```

---

## 📊 Component Overview

### Layout Components
- **Layout.jsx**: Main layout with navigation
- **ProtectedRoute.jsx**: Route protection based on roles

### Authentication
- **Login.jsx**: User login interface
- **Register.jsx**: User registration with role selection

### Student Pages
- **Dashboard.jsx**: Student overview and progress
- **CourseList.jsx**: Available courses with enrollment
- **CourseDetail.jsx**: Course information and content
- **TakeQuiz.jsx**: Interactive quiz interface
- **QuizResults.jsx**: Quiz result analysis

### Instructor Pages
- **Dashboard.jsx**: Instructor overview and stats
- **CreateCourse.jsx**: Course creation wizard
- **EditCourse.jsx**: Course editing interface
- **CreateQuiz.jsx**: Quiz creation with questions
- **QuizResults.jsx**: Student quiz performance

### Admin Pages
- **Dashboard.jsx**: Platform overview and stats
- **UserManagement.jsx**: User administration
- **CourseManagement.jsx**: Course oversight
- **QuizManagement.jsx**: Quiz administration

### Utility Components
- **LearningContentViewer.jsx**: Media content display
- **TestConnection.jsx**: API connection testing

---

## 🔄 State Management

### Redux Store Structure
```javascript
{
  auth: {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
    token: null
  },
  courses: {
    courses: [],
    enrolledCourses: [],
    completedCourses: [],
    currentCourse: null,
    loading: false,
    error: null
  },
  quizzes: {
    quizzes: [],
    currentQuiz: null,
    quizResults: [],
    loading: false,
    error: null
  },
  ui: {
    sidebarOpen: false,
    theme: 'light',
    notifications: [],
    loading: false
  }
}
```

---

## 🎨 UI/UX Features

### Design System
- **Color Palette**: Primary blues, neutral grays, status colors
- **Typography**: Inter font family with responsive sizing
- **Spacing**: Consistent spacing scale
- **Components**: Reusable card, button, form components

### Responsive Design
- **Mobile-First**: Optimized for mobile devices
- **Grid System**: Responsive grid layouts
- **Navigation**: Mobile-friendly sidebar navigation
- **Touch Support**: Touch-friendly interface elements

### Accessibility
- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus handling
- **Semantic HTML**: Meaningful HTML structure

---

## 📈 Performance & Optimization

### Code Splitting
- Lazy loading of route components
- Dynamic imports for large components
- Bundle optimization with Vite

### Image Optimization
- Responsive images with proper sizing
- Lazy loading for images
- WebP format support

### Caching Strategy
- Browser caching for static assets
- API response caching
- Local storage for user preferences

---

## 🔧 Development Guidelines

### Code Style
- Functional components with hooks
- Proper error boundaries
- Consistent naming conventions
- Component composition over inheritance

### Testing
- Unit tests for components
- Integration tests for API calls
- E2E tests for user flows
- Accessibility testing

### Performance
- Bundle size monitoring
- Runtime performance tracking
- Memory leak prevention
- Optimized re-renders

---

## 📈 Future Enhancements

### Planned Features
- Real-time notifications (WebSocket)
- Offline support (Service Worker)
- Progressive Web App (PWA)
- Advanced analytics dashboard
- Mobile app (React Native)

### Technical Improvements
- TypeScript migration
- Micro-frontend architecture
- Advanced caching (Redis)
- Performance optimization
- WCAG 2.1 compliance

---

*This documentation provides a comprehensive overview of the SkillSphere Java Frontend. For specific implementation details, refer to the source code and inline comments.*
