import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { createCourse } from '../../store/slices/courseSlice';
import { BookOpen, Save, ArrowLeft, Upload, X, FileText, Clock } from 'lucide-react';

const schema = yup.object({
  title: yup.string().min(3, 'Title must be at least 3 characters').required('Title is required'),
  description: yup.string().min(10, 'Description must be at least 10 characters').required('Description is required'),
  durationMinutes: yup.number().min(1, 'Duration must be at least 1 minute').required('Duration is required'),
}).required();

const CreateCourse = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.courses);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Learning material upload state
  const [learningMaterials, setLearningMaterials] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [selectedMaterialType, setSelectedMaterialType] = useState('document');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Learning material handling functions
  const handleLearningMaterialUpload = (e) => {
    const files = Array.from(e.target.files);
    setLearningMaterials(prev => [...prev, ...files]);
  };

  const removeLearningMaterial = (index) => {
    setLearningMaterials(prev => prev.filter((_, i) => i !== index));
  };

  // Cover image handling functions
  const handleCoverImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
    }
  };

  const removeCoverImage = () => {
    setCoverImage(null);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Create FormData for file uploads
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('durationMinutes', data.durationMinutes);
      
      // Add cover image if selected
      if (coverImage) {
        formData.append('coverImage', coverImage);
      }
      
      // Add all learning materials
      learningMaterials.forEach((material, index) => {
        formData.append('learningMaterials', material);
      });

      // Debug: Log what we're sending
      console.log('Sending course data:');
      console.log('Title:', data.title);
      console.log('Description:', data.description);
      console.log('Duration:', data.durationMinutes);
      console.log('Learning Materials:', learningMaterials.map(m => m.name));
      console.log('FormData entries:');
      for (let [key, value] of formData.entries()) {
        console.log(key, ':', value);
      }

      await dispatch(createCourse(formData)).unwrap();
      reset();
      setLearningMaterials([]);
      setCoverImage(null);
      navigate('/instructor/courses');
    } catch (error) {
      console.error('Course creation failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/instructor/courses')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Courses</span>
          </button>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Create New Course</h1>
      </div>

      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-primary-100 rounded-lg">
            <BookOpen className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Course Information</h2>
            <p className="text-sm text-gray-600">Fill in the details for your new course</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Course Title *
            </label>
            <input
              {...register('title')}
              type="text"
              className="input-field"
              placeholder="Enter course title"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Course Description *
            </label>
            <textarea
              {...register('description')}
              rows={6}
              className="input-field resize-none"
              placeholder="Describe what students will learn in this course..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="durationMinutes" className="block text-sm font-medium text-gray-700 mb-2">
              Course Duration (minutes) *
            </label>
            <div className="relative">
              <input
                {...register('durationMinutes')}
                type="number"
                min="1"
                className="input-field pl-10"
                placeholder="Enter duration in minutes"
              />
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
            {errors.durationMinutes && (
              <p className="mt-1 text-sm text-red-600">{errors.durationMinutes.message}</p>
            )}
          </div>

          {/* Cover Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cover Image
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverImageUpload}
                className="hidden"
                id="coverImageUpload"
              />
              <label htmlFor="coverImageUpload" className="cursor-pointer">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-sm text-gray-600">Click to upload cover image</p>
                <p className="text-xs text-gray-500 mt-1">JPG, PNG, GIF up to 10MB</p>
              </label>
            </div>
            {coverImage && (
              <div className="mt-4 flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Upload className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{coverImage.name}</span>
                  <span className="text-xs text-gray-500">({(coverImage.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
                <button
                  type="button"
                  onClick={removeCoverImage}
                  className="text-red-600 hover:text-red-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Learning Material Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Learning Materials
            </label>
            
            {/* Material Type Dropdown */}
            <div className="mb-4">
              <label htmlFor="materialType" className="block text-sm font-medium text-gray-700 mb-2">
                Material Type
              </label>
              <select
                id="materialType"
                value={selectedMaterialType}
                onChange={(e) => setSelectedMaterialType(e.target.value)}
                className="input-field"
              >
                <option value="document">Document (DOC, DOCX)</option>
                <option value="pdf">PDF</option>
                <option value="video">Video (MP4, AVI, MOV)</option>
                <option value="excel">Excel (XLS, XLSX)</option>
                <option value="apk">APK</option>
                <option value="zip">ZIP/RAR</option>
              </select>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              <input
                type="file"
                multiple
                onChange={handleLearningMaterialUpload}
                className="hidden"
                id="learningMaterialUpload"
              />
              <label htmlFor="learningMaterialUpload" className="cursor-pointer">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-sm text-gray-600">Click to upload learning materials</p>
                <p className="text-xs text-gray-500 mt-1">Any file format - PDFs, Videos, Images, Documents up to 200MB each</p>
              </label>
            </div>
            {learningMaterials.length > 0 && (
              <div className="mt-4 space-y-2">
                {learningMaterials.map((material, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{material.name}</span>
                      <span className="text-xs text-gray-500">({(material.size / 1024 / 1024).toFixed(2)} MB)</span>
                      <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">Type: {selectedMaterialType}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLearningMaterial(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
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
              onClick={() => navigate('/instructor/courses')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="btn-primary flex items-center space-x-2"
            >
              {isSubmitting || loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Create Course</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="p-1 bg-blue-100 rounded">
            <BookOpen className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 mb-1">Course Creation Tips</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Use a clear, descriptive title that explains what the course covers</li>
              <li>• Write a detailed description that outlines learning objectives</li>
              <li>• Set an appropriate duration that reflects the actual course length</li>
              <li>• Choose the correct material type for better organization</li>
              <li>• You can add quizzes and media content after creating the course</li>
              <li>• Students will be able to enroll once the course is published</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCourse; 