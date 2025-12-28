import React, { useState } from 'react';
import { API_BASE_URL, getAuthHeaders } from '../../services/api';

const Checkout = () => {
  const [jobId, setJobId] = useState('');
  const [loading, setLoading] = useState(false);

  const startCheckout = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/payment/create-session`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ purpose: 'shortlist_access', jobId: jobId ? Number(jobId) : undefined, amount: 49, currency: 'USD' })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to create session');
      window.location.href = data.url;
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-xl mx-auto bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h2 className="text-2xl font-bold mb-4">Payment Checkout</h2>
        <label className="block mb-2">Job ID (optional)</label>
        <input value={jobId} onChange={(e)=>setJobId(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white mb-4" placeholder="Enter job ID for context" />
        <button onClick={startCheckout} disabled={loading} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded">
          {loading ? 'Creating session...' : 'Pay to View Shortlist'}
        </button>
      </div>
    </div>
  );
};

export default Checkout;

