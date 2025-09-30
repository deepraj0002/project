import { useState, useEffect } from 'react';
import api from '../services/api';

const TestConnection = () => {
  const [status, setStatus] = useState('Testing...');
  const [error, setError] = useState(null);

  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await api.get('/test/quiz-results');
        setStatus(`Backend is running successfully. Quiz results count: ${response.length || 0}`);
      } catch (err) {
        setError(`Connection failed: ${err.message}`);
        setStatus('Backend connection failed');
      }
    };

    testConnection();
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-2">Backend Connection Test</h2>
      <p className="text-sm text-gray-600">{status}</p>
      {error && (
        <p className="text-sm text-red-600 mt-2">{error}</p>
      )}
    </div>
  );
};

export default TestConnection; 