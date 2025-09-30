import { useState, useRef, useEffect } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, Download, FileText, Video, Image, AlertCircle, Eye } from 'lucide-react';

// Video Player Component with Authentication
const VideoPlayer = ({ material, onDownload, onError }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const videoRef = useRef(null);

  const getFileUrl = () => {
    if (material.fileUrl.startsWith('http')) {
      return material.fileUrl;
    }
    return `http://localhost:8080${material.fileUrl}`;
  };

  useEffect(() => {
    const loadVideo = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch(getFileUrl(), {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        setVideoUrl(objectUrl);
        setIsLoading(false);
        console.log('Video loaded successfully');
      } catch (err) {
        console.error('Error loading video:', err);
        setError(err.message);
        setIsLoading(false);
        onError?.(err.message);
      }
    };

    loadVideo();

    // Cleanup
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [material]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-black">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading video...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-black">
        <div className="text-center text-white p-6">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
          <h3 className="text-lg font-medium mb-2">Video Error</h3>
          <p className="text-gray-300 mb-4">{error}</p>
          <div className="space-y-2">
            <button
              onClick={onDownload}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg mr-2"
            >
              Download Video
            </button>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-black">
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-contain"
        controls
        preload="metadata"
        onError={(e) => {
          console.error('Video error:', e);
          setError('Failed to play video');
        }}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

// PDF Viewer Component with Authentication
const PDFViewer = ({ url, filename, onError }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPDF = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching PDF:', err);
        setError(err.message);
        setLoading(false);
        onError?.(err);
      }
    };

    fetchPDF();

    // Cleanup function
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [url, onError]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading PDF...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">PDF Error</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.open(url, '_blank')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Open in New Tab
          </button>
        </div>
      </div>
    );
  }

  return (
    <iframe
      src={`${pdfUrl}#toolbar=1&navpanes=1&scrollbar=1&view=FitH`}
      className="w-full h-full border-0"
      title={filename}
      style={{ minHeight: '75vh' }}
    />
  );
};

const LearningContentViewer = ({ material, onClose }) => {
  const [videoError, setVideoError] = useState(null);
  const containerRef = useRef(null);

  const isVideo = material.fileType && material.fileType.startsWith('video/');
  const isPDF = material.fileType === 'application/pdf';
  const isImage = material.fileType && material.fileType.startsWith('image/');

  const getFileUrl = () => {
    if (material.fileUrl.startsWith('http')) {
      return material.fileUrl;
    }
    return `http://localhost:8080${material.fileUrl}`;
  };

  // Reset state when material changes
  useEffect(() => {
    setVideoError(null);
  }, [material]);



  const handleDownload = async () => {
    try {
      // Use the download endpoint for all file types
      const downloadUrl = material.fileUrl.includes('/stream') 
        ? material.fileUrl.replace('/stream', '/download')
        : material.fileUrl;
      
      const fullUrl = downloadUrl.startsWith('http') 
        ? downloadUrl 
        : `http://localhost:8080${downloadUrl}`;

      const response = await fetch(fullUrl, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const downloadUrl2 = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl2;
      link.download = material.originalFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl2);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const getMaterialIcon = () => {
    if (isVideo) {
      return <Video className="h-6 w-6 text-red-500" />;
    } else if (isPDF) {
      return <FileText className="h-6 w-6 text-blue-500" />;
    } else if (isImage) {
      return <Image className="h-6 w-6 text-green-500" />;
    } else {
      return <FileText className="h-6 w-6 text-gray-500" />;
    }
  };



  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-2">
      <div 
        ref={containerRef}
        className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[95vh] overflow-hidden"
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b border-gray-200 ${isPDF ? 'p-2' : 'p-4'}`}>
          <div className="flex items-center space-x-3">
            {getMaterialIcon()}
            <div>
              <h3 className={`font-semibold text-gray-900 ${isPDF ? 'text-sm' : ''}`}>{material.originalFileName}</h3>
              <p className={`text-gray-600 ${isPDF ? 'text-xs' : 'text-sm'}`}>
                {(material.fileSize / (1024 * 1024)).toFixed(1)} MB
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Download"
            >
              <Download className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
                                {isVideo ? (
             <VideoPlayer 
               material={material} 
               onDownload={handleDownload}
               onError={(error) => setVideoError(error)}
             />
           ) : isPDF ? (
            <div className="h-full min-h-[80vh]">
              <PDFViewer 
                url={getFileUrl()} 
                filename={material.originalFileName}
                onError={(error) => {
                  console.error('PDF load error:', error);
                  setVideoError('Failed to load PDF. Please try downloading the file.');
                }}
              />
            </div>
          ) : isImage ? (
            <div className="flex items-center justify-center p-4">
              <img
                src={getFileUrl()}
                alt={material.originalFileName}
                className="max-w-full max-h-full object-contain"
                crossOrigin="anonymous"
                onError={(e) => {
                  console.error('Image load error:', e);
                  e.target.style.display = 'none';
                }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center p-8">
              <div className="text-center">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">File Preview Not Available</h3>
                <p className="text-gray-600 mb-4">
                  This file type cannot be previewed. Please download to view.
                </p>
                <button
                  onClick={handleDownload}
                  className="btn-primary flex items-center space-x-2 mx-auto"
                >
                  <Download className="h-4 w-4" />
                  <span>Download File</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LearningContentViewer; 