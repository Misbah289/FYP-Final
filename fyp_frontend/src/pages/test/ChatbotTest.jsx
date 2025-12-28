import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../../services/api';

const ChatbotTest = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null); // attemptId
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const timerRef = useRef(null);
  const [remaining, setRemaining] = useState(30 * 60);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('userData') || '{}');
    if (!u || (!u.accessToken && !u.token)) {
      navigate('/login');
      return;
    }
    setUser(u);
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    const category = params.get('category') || 'Frontend';
    const jobId = params.get('jobId');
    const token = user.accessToken || user.token;
    // Start test (creates questions and test)
    const start = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/test/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ category, jobId, numQuestions: 10 })
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Failed to start test');
        const testId = data.data.testId;
        const startAttempt = await fetch(`${API_BASE_URL}/test-attempts/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ testId })
        });
        const attemptData = await startAttempt.json();
        if (!startAttempt.ok || !attemptData.success) throw new Error(attemptData.message || 'Failed to start attempt');
        const attempt = attemptData.data;
        setSession(attempt.id);
        setProgress({ current: attempt.answeredQuestions || 0, total: attempt.totalQuestions || 0 });
        // Fetch first question
        const testRes = await fetch(`${API_BASE_URL}/tests/${testId}`, { headers: { Authorization: `Bearer ${token}` } });
        const testDetail = await testRes.json();
        const next = (testDetail.data?.questions || [])[0];
        setQuestion(next ? { id: next.id, type: next.questionType, text: next.question, options: next.options } : null);
        setLoading(false);
        // start timer
        timerRef.current = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
      } catch (err) {
        setLoading(false);
        alert(err.message);
      }
    };
    start();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [user, params]);

  const submit = async () => {
    if (!session || !question) return;
    const token = user.accessToken || user.token;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/test/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ session_id: session, question_id: question.id, answer, job_category: params.get('category') || 'Frontend' })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to submit');
      setFeedback(data.feedback);
      setProgress((p) => ({ current: Math.min(p.current + 1, p.total), total: p.total }));
      if (data.test_complete) {
        setComplete(true);
        const r = await fetch(`${API_BASE_URL}/test/results/${session}`, { headers: { Authorization: `Bearer ${token}` } });
        const rr = await r.json();
        if (r.ok && rr.success) {
          alert(`Score: ${rr.total_score}% - ${rr.passed ? 'Passed' : 'Failed'}`);
        }
        return;
      }
      const next = data.next_question;
      setQuestion(next ? { id: next.id, type: next.question_type, text: next.question_text, options: next.options } : null);
      setAnswer('');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <div>Progress: {progress.current}/{progress.total}</div>
          <div>Time: {minutes}:{seconds}</div>
        </div>
        {!question && !loading && !complete && (
          <div className="p-6 bg-gray-800 rounded">Loading first question...</div>
        )}
        {question && (
          <div className="space-y-4">
            <div className="p-6 bg-gray-800 rounded">
              <div className="font-semibold mb-2">Question</div>
              <div>{question.text}</div>
            </div>
            {Array.isArray(question.options) && (
              <div className="p-4 bg-gray-800 rounded">
                {question.options.map((opt, i) => (
                  <label key={i} className="block py-1">
                    <input type="radio" name="opt" className="mr-2" onChange={() => setAnswer(opt)} />{opt}
                  </label>
                ))}
              </div>
            )}
            {!Array.isArray(question.options) && (
              <textarea className="w-full p-3 bg-gray-800 rounded" rows={8} value={answer} onChange={(e)=>setAnswer(e.target.value)} placeholder="Write your answer here..." />
            )}
            <div className="flex gap-3">
              <button disabled={loading} onClick={submit} className="px-5 py-2 bg-cyan-600 rounded">Submit</button>
              {feedback && <span className="text-cyan-400">{feedback}</span>}
            </div>
          </div>
        )}
        {complete && (
          <div className="mt-6 p-6 bg-gray-800 rounded">Test complete. You can retry from job details.</div>
        )}
      </div>
    </div>
  );
};

export default ChatbotTest;

