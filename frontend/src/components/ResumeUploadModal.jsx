import { useState } from 'react';
import { uploadResume } from '../services/api';

function ResumeUploadModal({ open, onClose, applicationId, applicationName, onUploaded }) {
  const [resume, setResume] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  if (!open) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    
    if (!file) {
      setResume(null);
      return;
    }

    // Validate file type
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExt)) {
      setError('Invalid file type. Please upload PDF, DOC, or DOCX only.');
      setResume(null);
      e.target.value = '';
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Maximum size is 5MB.');
      setResume(null);
      e.target.value = '';
      return;
    }

    setResume(file);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!resume) {
      setError('Please select a resume file');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      const updatedApplication = await uploadResume(
        applicationId,
        resume,
        (progress) => setUploadProgress(progress)
      );

      alert('✅ Resume uploaded successfully!');
      if (onUploaded) {
        onUploaded(updatedApplication);
      }
      onClose();
      // Reset form
      setResume(null);
      setUploadProgress(0);
      const fileInput = document.getElementById('resume-upload-modal');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      console.error('Upload error:', err);
      let errorMsg = 'Failed to upload resume';
      if (err.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          errorMsg = err.response.data.detail.map(item => 
            typeof item === 'string' ? item : item.msg || JSON.stringify(item)
          ).join(', ');
        } else {
          errorMsg = String(err.response.data.detail);
        }
      } else if (err.message) {
        errorMsg = String(err.message);
      }
      setError(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
        <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-purple-600 flex justify-between items-center rounded-t-2xl">
          <h3 className="text-2xl font-extrabold text-white flex items-center">
            <span className="mr-2">📄</span> Upload Resume
            {applicationName && (
              <span className="ml-3 text-lg font-normal text-indigo-100">
                for {applicationName}
              </span>
            )}
          </h3>
          <button
            onClick={onClose}
            disabled={uploading}
            className="text-white hover:text-gray-200 text-3xl font-bold transition disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
              <div className="flex items-center">
                <span className="text-red-500 text-xl mr-2">⚠️</span>
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {/* Resume Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">
                📄 Resume File *
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-indigo-500 transition">
                <input
                  type="file"
                  id="resume-upload-modal"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={uploading}
                />
                <label
                  htmlFor="resume-upload-modal"
                  className={`cursor-pointer block ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="text-5xl mb-3">📎</div>
                  {resume ? (
                    <div className="space-y-2">
                      <p className="font-bold text-indigo-600">{resume.name}</p>
                      <p className="text-sm text-gray-600">
                        {(resume.size / 1024).toFixed(2)} KB
                      </p>
                      {!uploading && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setResume(null);
                            document.getElementById('resume-upload-modal').value = '';
                          }}
                          className="text-red-600 hover:text-red-800 font-bold text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-gray-700 mb-1">
                        Click to upload resume
                      </p>
                      <p className="text-sm text-gray-500">
                        PDF, DOC, or DOCX (Max 5MB)
                      </p>
                    </div>
                  )}
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Accepted formats: PDF (.pdf), Word (.doc, .docx) • Maximum size: 5MB
              </p>
            </div>

            {/* Upload Progress */}
            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-8">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-bold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading || !resume}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Uploading...
                </span>
              ) : (
                '✅ Upload Resume'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResumeUploadModal;

