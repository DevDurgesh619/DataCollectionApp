'use client';

import { useState, useEffect, FormEvent } from 'react';

// Define the shape of a submission object for TypeScript
// This should match the data returned by your API
type Submission = {
  id: string;
  userId: string;
  status: string;
  aiScanResponse: any; // Using 'any' for flexibility with the complex API response
  createdAt: string;
};

// Define the shape for the ground truth scores the expert will input
type GroundTruthScores = {
  [key: string]: number | string;
};

export default function AdminDashboardPage() {
  // State for the list of submissions
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // State for the review modal
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [groundTruthScores, setGroundTruthScores] = useState<GroundTruthScores>({});
  const [isUpdating, setIsUpdating] = useState(false);

  // Function to fetch pending submissions from the API
  const fetchSubmissions = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/reviews/pending');
      if (!response.ok) {
        throw new Error('Failed to fetch data.');
      }
      const data = await response.json();
      setSubmissions(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data when the component first loads
  useEffect(() => {
    fetchSubmissions();
  }, []);

  // Handler to open the review modal for a specific submission
  const handleOpenReview = (submission: Submission) => {
    setSelectedSubmission(submission);
    // Pre-populate with main scores from API as a starting point
    setGroundTruthScores({
      hydration: submission.aiScanResponse?.hydration?.area_results[0]?.main_metric.value || 0,
      acne: submission.aiScanResponse?.acne?.area_results[0]?.main_metric.value || 0,
      pigmentation: submission.aiScanResponse?.pigmentation?.area_results[0]?.main_metric.value || 0,
      // Add other parameters here
    });
  };

  // Handler to close the modal
  const handleCloseReview = () => {
    setSelectedSubmission(null);
    setGroundTruthScores({});
  };

  // Handler for input changes in the review form
  const handleScoreChange = (param: string, value: string) => {
    setGroundTruthScores(prev => ({ ...prev, [param]: Number(value) }));
  };

  // Handler to submit the final ground truth scores
  //@ts-ignore
  const handleSubmitReview = async (event: FormEvent<FormElement>) => {
    event.preventDefault();
    if (!selectedSubmission) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`/api/reviews/${selectedSubmission.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groundTruthScores }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to update submission.");
      }

      // Success! Close modal and refresh the list
      handleCloseReview();
      fetchSubmissions(); // Re-fetch to remove the completed item from the list

    } catch (err: any) {
      alert(`Error: ${err.message}`); // Simple alert for errors
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return <p className="text-center mt-10">Loading pending reviews...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">Error: {error}</p>;

  return (
    <div className="container mx-auto p-4 sm:p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Expert Review Dashboard</h1>
      
      {submissions.length === 0 ? (
        <p className="text-gray-500">No submissions are currently pending review.</p>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub.id} className="p-4 bg-white border rounded-lg shadow-sm flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-700">User ID: <span className="font-mono">{sub.userId}</span></p>
                <p className="text-sm text-gray-500">Submitted: {new Date(sub.createdAt).toLocaleString()}</p>
              </div>
              <button 
                onClick={() => handleOpenReview(sub)}
                className="px-4 py-2 bg-blue-500 text-white rounded text-sm font-semibold hover:bg-blue-600 transition-colors"
              >
                Review
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 m-4">
            <h2 className="text-xl font-bold mb-4">Reviewing Submission</h2>
            <p className="text-sm text-gray-600 mb-4">User ID: {selectedSubmission.userId}</p>
            
            {/* Display key AI scan results for context */}
            <div className="mb-6 p-4 bg-gray-50 rounded border">
              <h3 className="font-semibold text-gray-700 mb-2">Key AI Scan Metrics (Face)</h3>
              <ul className="text-xs space-y-1 text-gray-600">
                <li><strong>Acne Score:</strong> {selectedSubmission.aiScanResponse?.acne?.area_results[0]?.main_metric.value}</li>
                <li><strong>Hydration Score:</strong> {selectedSubmission.aiScanResponse?.hydration?.area_results[0]?.main_metric.value}</li>
                <li><strong>Pigmentation Score:</strong> {selectedSubmission.aiScanResponse?.pigmentation?.area_results[0]?.main_metric.value}</li>
              </ul>
            </div>

            <form onSubmit={handleSubmitReview}>
              <h3 className="font-semibold text-gray-700 mb-2">Enter Ground Truth Scores (0-100)</h3>
              <div className="space-y-4">
                {Object.keys(groundTruthScores).map(param => (
                  <div key={param}>
                    <label htmlFor={param} className="capitalize block text-sm font-medium text-gray-700">{param}</label>
                    <input
                      type="number"
                      id={param}
                      value={groundTruthScores[param]}
                      onChange={(e) => handleScoreChange(param, e.target.value)}
                      min="0" max="100" step="0.1" required
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-end space-x-4">
                <button type="button" onClick={handleCloseReview} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
                  Cancel
                </button>
                <button type="submit" disabled={isUpdating} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400">
                  {isUpdating ? "Submitting..." : "Submit Ground Truth"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}