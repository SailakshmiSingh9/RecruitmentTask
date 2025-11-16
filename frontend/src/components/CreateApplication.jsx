import { useState } from 'react';
import { createApplication } from '../services/api';

// This is a helper function to convert file to base64
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Remove data URL prefix (e.g., "data:application/pdf;base64,")
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

const CreateApplication = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    candidate_name: '',
    candidate_email: '',
    resume_file: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    if (e.target.name === 'resume_file') {
      setFormData({
        ...formData,
        resume_file: e.target.files[0],
      });
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let resumeData = null;
      let resumeFilename = null;

      if (formData.resume_file) {
        resumeData = await fileToBase64(formData.resume_file);
        resumeFilename = formData.resume_file.name;
      }

      const applicationData = {
        candidate_name: formData.candidate_name,
        candidate_email: formData.candidate_email,
        resume_filename: resumeFilename,
        resume_data: resumeData,
      };

      await createApplication(applicationData);
      
      if (onSuccess) onSuccess();
      // Reset form
      setFormData({
        candidate_name: '',
        candidate_email: '',
        resume_file: null,
      });
      alert('Application created successfully!');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Application</h3>
      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="candidate_name" className="block text-sm font-medium text-gray-700">
            Candidate Name
          </label>
          <input
            id="candidate_name"
            name="candidate_name"
            type="text"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            value={formData.candidate_name}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="candidate_email" className="block text-sm font-medium text-gray-700">
            Candidate Email
          </label>
          <input
            id="candidate_email"
            name="candidate_email"
            type="email"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            value={formData.candidate_email}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="resume_file" className="block text-sm font-medium text-gray-700">
            Resume (PDF)
          </label>
          <input
            id="resume_file"
            name="resume_file"
            type="file"
            accept=".pdf,.doc,.docx"
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            onChange={handleChange}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Application'}
        </button>
      </form>
    </div>
  );
};

export default CreateApplication;

