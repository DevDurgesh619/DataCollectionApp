'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import type { Question } from '@/lib/types';

export default function UserDashboardPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  // State to manage which view is shown: 'upload', 'questionnaire', or 'completed'
  const [view, setView] = useState<'upload' | 'questionnaire' | 'completed'>('upload');
  
  // State for the forms
  const [file, setFile] = useState<File | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Protect the page: redirect if not authenticated
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/auth');
    }
  }, [user, isAuthLoading, router]);

  // Handler for the initial photo upload
  const handlePhotoSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !file) return;

    setIsLoading(true);
    setMessage('');
    
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('user_id', user.id);

    try {
      const response = await fetch('/api/submission', { method: 'POST', body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Photo submission failed.');
      
      // SUCCESS! Now prepare for the questionnaire
      setSubmissionId(data.submissionId);
      const questionsResponse = await fetch('/api/questions');
      const questionsData = await questionsResponse.json();
      setQuestions(questionsData);
      setView('questionnaire'); // <-- Switch to the questionnaire view

    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handler for when a user selects a questionnaire answer
  const handleAnswerChange = (questionId: string, answerId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerId }));
  };

  // Handler for submitting the final questionnaire answers
  const handleQuestionnaireSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!submissionId) return;

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch(`/api/submission/${submissionId}/questionnaire`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to save answers.');
      
      setMessage("Thank you! Your full submission has been received and is now pending expert review.");
      setView('completed'); // <-- Switch to the final completed view

    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Show a loading screen while authentication is being checked
  if (isAuthLoading || !user) {
    return <p className="flex min-h-screen items-center justify-center">Loading session...</p>;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-gray-50">
      <div className="w-full max-w-lg p-6 sm:p-8 space-y-6 bg-white rounded-lg shadow-xl">
        
        {/* View 1: Photo Upload Form */}
        {view === 'upload' && (
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-center text-gray-800">Hello, {user.email}!</h1>
            <p className="text-center text-gray-600 mb-6">Step 1: Upload your photo for analysis.</p>
            <form onSubmit={handlePhotoSubmit} className="space-y-4">
              <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
              />
              <button type="submit" disabled={isLoading || !file} className="w-full px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-md hover:bg-violet-700 disabled:bg-gray-400">
                {isLoading ? 'Analyzing...' : 'Upload and Continue'}
              </button>
            </form>
          </div>
        )}

        {/* View 2: Questionnaire Form */}
        {view === 'questionnaire' && (
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-center text-gray-800">Step 2: Tell Us More</h1>
            <p className="text-center text-gray-600 mb-6">Your photo has been analyzed. Please answer the following questions.</p>
            <form onSubmit={handleQuestionnaireSubmit} className="space-y-6">
              {questions.map((q) => (
                <div key={q.id}>
                  <p className="block text-sm font-medium text-gray-700">{q.text}</p>
                  <div className="mt-2 space-y-2">
                    {q.answers.map((option) => (
                      <label key={option.id} className="flex items-center">
                        <input
                          type="radio"
                          name={q.id}
                          value={option.id}
                          onChange={() => handleAnswerChange(q.id, option.id)}
                          className="focus:ring-violet-500 h-4 w-4 text-violet-600 border-gray-300"
                          required
                        />
                        <span className="ml-3 text-sm text-gray-600">{option.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button type="submit" disabled={isLoading} className="w-full mt-4 px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-md hover:bg-violet-700 disabled:bg-gray-400">
                {isLoading ? 'Saving...' : 'Submit Answers'}
              </button>
            </form>
          </div>
        )}

        {/* View 3: Completion Message */}
        {view === 'completed' && (
          <div className="text-center">
             <h1 className="text-2xl font-bold text-center text-green-600">Thank You!</h1>
             <p className="text-gray-600 mt-2">Your submission is complete and will be reviewed by an expert shortly.</p>
          </div>
        )}

        {message && <p className="mt-4 text-center text-sm font-bold text-red-600">{message}</p>}
      </div>
    </main>
  );
}