import { useState } from 'react';
import { shortlistCandidate, scheduleInterview, rejectCandidate, hireCandidate, putOnHold, downloadResume } from '../services/api';
import ScheduleInterview from './ScheduleInterview';
import ResumeUploadModal from './ResumeUploadModal';

function ApplicationList({ applications, onRefresh, isLoading = false }) {
  const [loading, setLoading] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [resumeData, setResumeData] = useState(null);

  const handleShortlist = async (applicationId) => {
    if (!window.confirm('✅ Shortlist this candidate?')) {
      return;
    }

    try {
      setLoading(true);
      await shortlistCandidate(applicationId);
      alert('🎉 Candidate shortlisted successfully!');
      onRefresh();
    } catch (err) {
      console.error('Shortlist error:', err);
      const errorMsg = err.response?.data?.detail || err.message || 'Unknown error';
      alert('❌ Failed to shortlist candidate: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (applicationId, candidateName) => {
    if (!window.confirm(`❌ Reject ${candidateName}? This cannot be undone.`)) {
      return;
    }

    try {
      setLoading(true);
      await rejectCandidate(applicationId);
      alert('✅ Candidate rejected');
      onRefresh();
    } catch (err) {
      console.error('Reject error:', err);
      const errorMsg = err.response?.data?.detail || err.message || 'Unknown error';
      alert('❌ Failed to reject candidate: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleHire = async (applicationId, candidateName) => {
    if (!window.confirm(`🎉 Hire ${candidateName}? This will mark them as successfully recruited.`)) {
      return;
    }

    try {
      setLoading(true);
      await hireCandidate(applicationId);
      alert('🎊 Congratulations! Candidate hired successfully!');
      onRefresh();
    } catch (err) {
      console.error('Hire error:', err);
      const errorMsg = err.response?.data?.detail || err.message || 'Unknown error';
      alert('❌ Failed to hire candidate: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleOnHold = async (applicationId, candidateName) => {
    if (!window.confirm(`⏸️ Put ${candidateName} on hold?`)) {
      return;
    }

    try {
      setLoading(true);
      await putOnHold(applicationId);
      alert('⏸️ Application put on hold');
      onRefresh();
    } catch (err) {
      console.error('On-hold error:', err);
      const errorMsg = err.response?.data?.detail || err.message || 'Unknown error';
      alert('❌ Failed to put candidate on hold: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleViewResume = (app) => {
    setResumeData(app);
    setShowResumeModal(true);
  };

  const handleDownloadResume = async (applicationId, filename) => {
    try {
      setLoading(true);
      const blob = await downloadResume(applicationId);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      alert('✅ Resume downloaded successfully!');
    } catch (err) {
      console.error('Download error:', err);
      const errorMsg = err.response?.data?.detail || err.message || 'Unknown error';
      alert('❌ Failed to download resume: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadResume = (app) => {
    setSelectedApp(app);
    setShowUploadModal(true);
  };

  const handleUploadSuccess = () => {
    setShowUploadModal(false);
    setSelectedApp(null);
    onRefresh();
  };

  const handleScheduleClick = (app) => {
    setSelectedApp(app);
    setShowScheduleModal(true);
  };

  const handleScheduleSuccess = () => {
    setShowScheduleModal(false);
    setSelectedApp(null);
    onRefresh();
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-warning-soft/20 text-nude-700 border border-warning-soft',
      shortlisted: 'bg-info-soft/20 text-nude-700 border border-info-soft',
      interviewed: 'bg-accent-rose/20 text-nude-700 border border-accent-rose',
      hired: 'bg-success-soft/20 text-nude-700 border border-success-soft',
      rejected: 'bg-error-soft/20 text-nude-700 border border-error-soft',
      'on-hold': 'bg-nude-200 text-nude-700 border border-nude-300',
    };

    const icons = {
      pending: '⏳',
      shortlisted: '✅',
      interviewed: '🎤',
      hired: '🎉',
      rejected: '❌',
      'on-hold': '⏸️',
    };

    const safeStatus = status || 'pending';

    return (
      <span
        className={`px-3 py-1 inline-flex items-center text-xs leading-5 font-semibold rounded-full ${styles[safeStatus] || styles.pending}`}
      >
        <span className="mr-1.5">{icons[safeStatus] || icons.pending}</span>
        {safeStatus.charAt(0).toUpperCase() + safeStatus.slice(1).replace('-', ' ')}
      </span>
    );
  };

  const renderActions = (app) => {
    const buttonClass =
      "inline-flex items-center px-4 py-2 text-xs font-medium rounded-lg transition-all duration-200 ease-soft-ease focus:outline-none focus:ring-2 focus:ring-accent-500/20 disabled:opacity-50";

    switch (app.status) {
      case 'pending':
        return (
          <div className="flex gap-2">
            <button
              onClick={() => handleShortlist(app.id)}
              disabled={loading}
              className={`${buttonClass} bg-nude-300 text-nude-800 border border-nude-400 hover:bg-nude-400 hover:shadow-md hover:-translate-y-0.5`}
            >
              <span className="mr-1 text-success-soft">✓</span>
              Shortlist
            </button>
            <button
              onClick={() => handleReject(app.id, app.candidate_name)}
              disabled={loading}
              className={`${buttonClass} bg-transparent text-error-soft border border-error-soft hover:bg-error-soft/10 hover:text-nude-800 hover:shadow-sm`}
            >
              <span className="mr-1">✕</span>
              Reject
            </button>
          </div>
        );

      case 'shortlisted':
        return (
          <div className="flex gap-2">
            <button
              onClick={() => handleScheduleClick(app)}
              disabled={loading}
              className={`${buttonClass} bg-accent-sage text-white border border-transparent hover:bg-accent-sage/90 hover:shadow-md hover:-translate-y-0.5`}
            >
              📅 Schedule Interview
            </button>
            <button
              onClick={() => handleReject(app.id, app.candidate_name)}
              disabled={loading}
              className={`${buttonClass} bg-transparent text-error-soft border border-error-soft hover:bg-error-soft/10 hover:text-nude-800 hover:shadow-sm`}
            >
              <span className="mr-1">✕</span>
              Reject
            </button>
          </div>
        );

      case 'interviewed':
        return (
          <div className="flex gap-2">
            <button
              onClick={() => handleHire(app.id, app.candidate_name)}
              disabled={loading}
              className={`${buttonClass} bg-success-soft text-white border border-transparent hover:bg-success-soft/90 hover:shadow-md hover:-translate-y-0.5`}
            >
              🎉 Hire
            </button>
            <button
              onClick={() => handleOnHold(app.id, app.candidate_name)}
              disabled={loading}
              className={`${buttonClass} bg-nude-200 text-nude-800 border border-nude-300 hover:bg-nude-300 hover:shadow-sm`}
            >
              ⏸️ On Hold
            </button>
            <button
              onClick={() => handleReject(app.id, app.candidate_name)}
              disabled={loading}
              className={`${buttonClass} bg-transparent text-error-soft border border-error-soft hover:bg-error-soft/10 hover:text-nude-800 hover:shadow-sm`}
            >
              <span className="mr-1">✕</span>
              Reject
            </button>
          </div>
        );

      case 'hired':
        return (
          <div className="flex items-center gap-2">
            <span className="text-success-soft font-semibold text-sm">🎊 Successfully Hired</span>
          </div>
        );

      case 'on-hold':
        return (
          <div className="flex gap-2">
            <button
              onClick={() => handleHire(app.id, app.candidate_name)}
              disabled={loading}
              className={`${buttonClass} bg-success-soft text-white border border-transparent hover:bg-success-soft/90 hover:shadow-md hover:-translate-y-0.5`}
            >
              🎉 Hire
            </button>
            <button
              onClick={() => handleReject(app.id, app.candidate_name)}
              disabled={loading}
              className={`${buttonClass} bg-transparent text-error-soft border border-error-soft hover:bg-error-soft/10 hover:text-nude-800 hover:shadow-sm`}
            >
              <span className="mr-1">✕</span>
              Reject
            </button>
          </div>
        );

      case 'rejected':
        return (
          <span className="text-error-soft font-semibold text-sm">Rejected</span>
        );

      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white/95 rounded-2xl shadow-soft overflow-hidden border border-nude-200">
        <div className="px-8 py-6 border-b border-nude-200 bg-nude-50">
          <div className="h-8 bg-nude-200 rounded w-48 animate-pulse"></div>
        </div>
        <div className="p-6">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-4 border-b border-nude-100 last:border-0">
              <div className="h-12 w-12 bg-nude-200 rounded-full animate-pulse"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-nude-200 rounded w-32 animate-pulse"></div>
                <div className="h-3 bg-nude-200 rounded w-48 animate-pulse"></div>
              </div>
              <div className="h-6 bg-nude-200 rounded w-20 animate-pulse"></div>
              <div className="h-6 bg-nude-200 rounded w-24 animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!applications || applications.length === 0) {
    return (
      <div className="bg-white/95 rounded-2xl shadow-soft p-12 text-center border border-nude-200">
        <div className="text-nude-200 text-8xl mb-6">📭</div>
        <h3 className="text-2xl font-display font-semibold text-nude-800 mb-2">
          No Applications Found
        </h3>
        <p className="text-sm text-nude-700">
          Applications matching your filters will appear here
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white/95 rounded-2xl shadow-soft overflow-hidden border border-nude-200">
        <div className="px-8 py-6 border-b border-nude-200 bg-nude-50">
          <h2 className="text-2xl font-display font-semibold text-nude-800 flex items-center">
            <span className="text-3xl mr-3">📋</span>
            Job Applications ({applications.length})
          </h2>
          <p className="text-sm text-nude-700 mt-1">
            Manage and review candidate applications
          </p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-nude-200">
            <thead className="bg-nude-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-nude-700 uppercase tracking-wider">
                  Candidate
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-nude-700 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-nude-700 uppercase tracking-wider">
                  Resume
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-nude-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-nude-700 uppercase tracking-wider">
                  Applied Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-nude-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-nude-200">
              {applications.map((app) => (
                <tr
                  key={app.id}
                  className="hover:bg-nude-100 transition-colors duration-200"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-12 w-12 bg-nude-200 text-taupe-500 rounded-full flex items-center justify-center shadow-soft">
                        <span className="font-semibold text-lg">
                          {app.candidate_name?.charAt(0) || '?'}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-nude-800">
                          {app.candidate_name || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-nude-700 font-medium">
                    {app.candidate_email || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2 items-center">
                      {app.resume_filename ? (
                        <>
                          <button
                            onClick={() => handleViewResume(app)}
                            className="text-sm text-indigo-600 hover:text-indigo-900 font-bold flex items-center gap-1"
                          >
                            📄 View
                          </button>
                          <button
                            onClick={() => handleDownloadResume(app.id, app.resume_filename)}
                            disabled={loading}
                            className="text-sm text-green-600 hover:text-green-900 font-bold flex items-center gap-1 disabled:opacity-50"
                          >
                            ⬇️ Download
                          </button>
                        </>
                      ) : (
                        <span className="text-sm text-gray-400 italic">No resume</span>
                      )}
                      <button
                        onClick={() => handleUploadResume(app)}
                        className="text-sm text-purple-600 hover:text-purple-900 font-bold flex items-center gap-1"
                        title={app.resume_filename ? "Replace resume" : "Upload resume"}
                      >
                        {app.resume_filename ? '🔄 Replace' : '📤 Upload'}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(app.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                    {app.applied_at ? new Date(app.applied_at).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    }) : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {renderActions(app)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Interview Modal */}
      {showScheduleModal && selectedApp && (
        <ScheduleInterview
          applicationId={selectedApp.id}
          applicationName={selectedApp.candidate_name}
          onClose={() => {
            setShowScheduleModal(false);
            setSelectedApp(null);
          }}
          onSuccess={handleScheduleSuccess}
        />
      )}

      {/* View Resume Modal */}
      {showResumeModal && resumeData && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-purple-600 flex justify-between items-center rounded-t-2xl">
              <h3 className="text-2xl font-extrabold text-white flex items-center">
                <span className="mr-2">📄</span> Resume Details
              </h3>
              <button
                onClick={() => setShowResumeModal(false)}
                className="text-white hover:text-gray-200 text-3xl font-bold transition"
              >
                ×
              </button>
            </div>
            <div className="p-8">
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Candidate Name</label>
                  <p className="text-2xl font-extrabold text-gray-900 mt-2">{resumeData.candidate_name || 'N/A'}</p>
                </div>
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Email Address</label>
                  <p className="text-xl font-bold text-gray-900 mt-2">{resumeData.candidate_email || 'N/A'}</p>
                </div>
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Resume File</label>
                  <p className="text-xl font-bold text-indigo-600 mt-2 flex items-center gap-2">
                    📎 {resumeData.resume_filename || 'N/A'}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleDownloadResume(resumeData.id, resumeData.resume_filename)}
                      disabled={loading || !resumeData.resume_filename}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-bold disabled:opacity-50"
                    >
                      ⬇️ Download Resume
                    </button>
                    <button
                      onClick={() => {
                        setShowResumeModal(false);
                        handleUploadResume(resumeData);
                      }}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-bold"
                    >
                      🔄 Replace Resume
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl">
                    <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Application Status</label>
                    <div className="mt-3">
                      {getStatusBadge(resumeData.status)}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-xl">
                    <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Applied Date</label>
                    <p className="text-lg font-bold text-gray-900 mt-3">
                      {resumeData.applied_at ? new Date(resumeData.applied_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="bg-blue-50 p-6 rounded-xl border-l-4 border-blue-500">
                  <p className="text-sm text-gray-700">
                    <span className="font-bold text-blue-700">💡 Note:</span> In a production environment, the full resume PDF/document would be embedded here with preview and download capabilities.
                  </p>
                </div>
              </div>
            </div>
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setShowResumeModal(false)}
                className="px-8 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-700 hover:to-gray-800 transition font-bold shadow-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Resume Modal */}
      {showUploadModal && selectedApp && (
        <ResumeUploadModal
          open={showUploadModal}
          onClose={() => {
            setShowUploadModal(false);
            setSelectedApp(null);
          }}
          applicationId={selectedApp.id}
          applicationName={selectedApp.candidate_name}
          onUploaded={handleUploadSuccess}
        />
      )}
    </>
  );
}

export default ApplicationList;
