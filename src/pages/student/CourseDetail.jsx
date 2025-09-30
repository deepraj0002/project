import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { BookOpen, Download, Play, FileText, Image, Video, ArrowLeft, Users, Clock, Eye } from 'lucide-react';
import { courseAPI } from '../../services/api';
import { fetchEnrolledCourses } from '../../store/slices/courseSlice';
import { toast } from 'react-toastify';
import LearningContentViewer from '../../components/LearningContentViewer';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [showViewer, setShowViewer] = useState(false);

  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes} minutes`;
    } else if (minutes % 60 === 0) {
      return `${minutes / 60} hours`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours} hours ${remainingMinutes} minutes`;
    }
  };

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch course details
      const courseData = await courseAPI.getCourseDetails(courseId);
      setCourse(courseData);
      
      // Fetch course materials
      const materialsData = await courseAPI.getCourseMaterials(courseId);
      setMaterials(materialsData);
    } catch (err) {
      console.error('Error fetching course details:', err);
      setError('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const API_BASE_URL = 'http://localhost:8080';

  const handleDownload = async (material) => {
    try {
      console.log('Downloading:', material.originalFileName);

      // Build full URL for backend
      const url = material.fileUrl.startsWith('http')
        ? material.fileUrl
        : API_BASE_URL + material.fileUrl;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      // Download as blob
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = material.originalFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleStartLearning = async () => {
    try {
      console.log('🎯 Starting learning for course:', courseId);
      
      // Call start learning API to mark course as completed
      await courseAPI.startLearningCourse(courseId);
      console.log('✅ Course marked as completed on start learning');
      
      // Force refresh enrolled courses data multiple times to ensure UI update
      console.log('🔄 Force refreshing enrolled courses data...');
      await dispatch(fetchEnrolledCourses());
      console.log('✅ First refresh completed');
      
      // Second refresh after a small delay to ensure backend data is committed
      setTimeout(async () => {
        console.log('🔄 Second refresh after delay...');
        await dispatch(fetchEnrolledCourses());
        console.log('✅ Second refresh completed');
      }, 1500);
      
      // Third refresh after more delay
      setTimeout(async () => {
        console.log('🔄 Third refresh after longer delay...');
        await dispatch(fetchEnrolledCourses());
        console.log('✅ Third refresh completed');
      }, 3000);
      
      // Dispatch custom event to notify all components about course completion
      window.dispatchEvent(new CustomEvent('courseCompleted', {
        detail: { 
          courseId: courseId, 
          timestamp: new Date().toISOString(),
          message: 'Course marked as completed'
        }
      }));
      console.log('📢 Dispatched courseCompleted event');
      
      // Show success toast notification
      toast.success('🎉 Congratulations! Course completed successfully and moved to completed courses!', {
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      
      // Continue with viewing materials
      if (materials.length > 0) {
        setSelectedMaterial(materials[0]);
        setShowViewer(true);
      }
    } catch (error) {
      console.error('❌ Failed to start learning:', error);
      
      // Show specific error message
      const errorMessage = error.response?.data || error.message || 'Failed to start learning';
      toast.error(`❌ Error: ${errorMessage}`);
      
      // Still allow viewing materials even if API fails
      if (materials.length > 0) {
        setSelectedMaterial(materials[0]);
        setShowViewer(true);
      }
    }
  };

  const handleViewMaterial = (material) => {
    setSelectedMaterial(material);
    setShowViewer(true);
  };

  const handleCloseViewer = () => {
    setShowViewer(false);
    setSelectedMaterial(null);
  };

  const getMaterialIcon = (material) => {
    const fileType = material.fileType;
    if (fileType && fileType.startsWith('video/')) {
      return <Video className="h-5 w-5 text-red-500" />;
    } else if (fileType === 'application/pdf') {
      return <FileText className="h-5 w-5 text-blue-500" />;
    } else if (fileType && fileType.startsWith('image/')) {
      return <Image className="h-5 w-5 text-green-500" />;
    } else {
      return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };

  const canPreview = (material) => {
    const fileType = material.fileType;
    return (
      (fileType && fileType.startsWith('video/')) ||
      fileType === 'application/pdf' ||
      (fileType && fileType.startsWith('image/'))
    );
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
            onClick={fetchCourseDetails}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">Course not found</p>
          <button
            onClick={() => navigate('/student/enrolled-courses')}
            className="btn-primary"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/student/enrolled-courses')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Courses</span>
          </button>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Course Details</h1>
      </div>

      {/* Course Information */}
      <div className="card">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-primary-100 rounded-lg">
            <BookOpen className="h-8 w-8 text-primary-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{course.title}</h2>
            <p className="text-gray-600 mb-4">{course.description}</p>
            
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Instructor: {course.instructorName}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>Duration: {course.durationMinutes ? formatDuration(course.durationMinutes) : 'Duration not set'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Materials */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Download className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Course Materials</h2>
              <p className="text-sm text-gray-600">
                {materials.length > 0 
                  ? `${materials.length} material${materials.length > 1 ? 's' : ''} available`
                  : 'No materials available yet'
                }
              </p>
            </div>
          </div>
        </div>

        {materials.length > 0 ? (
          <div className="space-y-4">
            {materials.map((material, index) => (
              <div key={material.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getMaterialIcon(material)}
                    <div>
                      <h3 className="font-medium text-gray-900">{material.originalFileName}</h3>
                      <p className="text-sm text-gray-600">
                        {(material.fileSize / (1024 * 1024)).toFixed(1)} MB • {index + 1} of {materials.length}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {canPreview(material) && (
                      <button
                        onClick={() => handleViewMaterial(material)}
                        className="btn-secondary flex items-center space-x-2"
                        title="View/Play"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleDownload(material)}
                      className="btn-primary flex items-center space-x-2"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Download className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No materials available</h3>
            <p className="text-gray-600">Course materials will be added by your instructor</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card bg-gradient-to-r from-primary-50 to-secondary-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={handleStartLearning}
            disabled={materials.length === 0}
            className={`flex items-center justify-center space-x-2 ${
              materials.length > 0 
                ? 'btn-primary' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Play className="h-4 w-4" />
            <span>
              {materials.length > 0 
                ? `Start Learning (${materials.length} material${materials.length > 1 ? 's' : ''})`
                : 'No Materials Available'
              }
            </span>
          </button>
          <button 
            onClick={() => navigate(`/student/quizzes?courseId=${courseId}`)}
            className="btn-secondary flex items-center justify-center space-x-2"
          >
            <BookOpen className="h-4 w-4" />
            <span>Take Quizzes</span>
          </button>
        </div>
      </div>

      {/* Learning Content Viewer */}
      {showViewer && selectedMaterial && (
        <LearningContentViewer
          material={selectedMaterial}
          onClose={handleCloseViewer}
        />
      )}
    </div>
  );
};

export default CourseDetail; 