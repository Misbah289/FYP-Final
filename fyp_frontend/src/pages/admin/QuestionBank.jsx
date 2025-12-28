import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../services/api';

const QuestionBank = () => {
  const token = JSON.parse(localStorage.getItem('userData')||'{}').accessToken;
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({ questionType: 'multiple_choice', question: '', options: [], correctAnswer: '', points: 1, category: '', difficultyLevel: 'medium' });
  const [optInput, setOptInput] = useState('');

  const load = async () => {
    const res = await fetch(`${API_BASE_URL}/admin/questions`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (res.ok && data.success) setQuestions(data.data);
  };

  useEffect(()=>{ load(); }, []);

  const addOption = () => {
    if (!optInput.trim()) return;
    setForm(f => ({ ...f, options: [...(f.options||[]), optInput.trim()] }));
    setOptInput('');
  };

  const save = async () => {
    const res = await fetch(`${API_BASE_URL}/admin/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (res.ok && data.success) { setForm({ questionType: 'multiple_choice', question: '', options: [], correctAnswer: '', points: 1, category: '', difficultyLevel: 'medium' }); load(); }
  };

  const remove = async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/questions/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) load();
  };

  return (
    <div className="p-6 bg-gray-900 text-white min-h-screen">
      <h2 className="text-xl mb-4">Question Bank</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-gray-800 rounded">
          <div className="mb-2">
            <label>Type</label>
            <select className="w-full p-2 bg-gray-700" value={form.questionType} onChange={(e)=>setForm({ ...form, questionType: e.target.value })}>
              <option value="multiple_choice">Multiple Choice</option>
              <option value="coding">Coding</option>
              <option value="essay">Essay</option>
            </select>
          </div>
          <input className="w-full p-2 bg-gray-700 mb-2" placeholder="Category" value={form.category} onChange={(e)=>setForm({ ...form, category: e.target.value })} />
          <select className="w-full p-2 bg-gray-700 mb-2" value={form.difficultyLevel} onChange={(e)=>setForm({ ...form, difficultyLevel: e.target.value })}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <textarea className="w-full p-2 bg-gray-700 mb-2" rows={5} placeholder="Question text" value={form.question} onChange={(e)=>setForm({ ...form, question: e.target.value })} />
          {form.questionType === 'multiple_choice' && (
            <div className="mb-2">
              <div className="flex gap-2 mb-2">
                <input className="flex-1 p-2 bg-gray-700" placeholder="Add option" value={optInput} onChange={(e)=>setOptInput(e.target.value)} />
                <button className="px-3 py-2 bg-cyan-600" onClick={addOption}>Add</button>
              </div>
              <ul>
                {(form.options||[]).map((opt,i)=>(<li key={i} className="text-gray-300">- {opt}</li>))}
              </ul>
              <input className="w-full p-2 bg-gray-700 mt-2" placeholder="Correct Answer" value={form.correctAnswer} onChange={(e)=>setForm({ ...form, correctAnswer: e.target.value })} />
            </div>
          )}
          {form.questionType !== 'multiple_choice' && (
            <input className="w-full p-2 bg-gray-700 mb-2" placeholder="Reference Solution" value={form.correctAnswer} onChange={(e)=>setForm({ ...form, correctAnswer: e.target.value })} />
          )}
          <div className="flex gap-2">
            <input type="number" className="p-2 bg-gray-700" value={form.points} onChange={(e)=>setForm({ ...form, points: Number(e.target.value) })} />
            <button className="px-4 py-2 bg-cyan-600" onClick={save}>Save</button>
          </div>
        </div>
        <div className="p-4 bg-gray-800 rounded">
          <h3 className="mb-2">Questions</h3>
          <ul>
            {questions.map(q=> (
              <li key={q.id} className="mb-2 p-2 bg-gray-700 rounded">
                <div className="text-sm text-gray-400">{q.category} · {q.difficultyLevel || 'medium'} · {q.questionType}</div>
                <div>{q.question}</div>
                <button className="mt-2 px-3 py-1 bg-red-600" onClick={()=>remove(q.id)}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default QuestionBank;

