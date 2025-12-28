import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../services/api';

const AdminConfig = () => {
  const [configs, setConfigs] = useState([]);
  const [category, setCategory] = useState('Frontend');
  const [passingScore, setPassingScore] = useState(70);
  const [timeLimit, setTimeLimit] = useState(30);
  const [isActive, setIsActive] = useState(true);

  const token = JSON.parse(localStorage.getItem('userData')||'{}').accessToken;

  const load = async () => {
    const res = await fetch(`${API_BASE_URL}/admin/configs`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (res.ok && data.success) setConfigs(data.data);
  };

  const save = async () => {
    const res = await fetch(`${API_BASE_URL}/admin/configs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ category, passingScore, timeLimit, isActive })
    });
    const data = await res.json();
    if (res.ok && data.success) load();
  };

  useEffect(()=>{ load(); }, []);

  return (
    <div className="p-6 text-white bg-gray-900 min-h-screen">
      <h2 className="text-xl mb-4">Category Defaults</h2>
      <div className="flex gap-3 mb-4">
        <input className="p-2 bg-gray-800" value={category} onChange={(e)=>setCategory(e.target.value)} />
        <input type="number" className="p-2 bg-gray-800" value={passingScore} onChange={(e)=>setPassingScore(Number(e.target.value))} />
        <input type="number" className="p-2 bg-gray-800" value={timeLimit} onChange={(e)=>setTimeLimit(Number(e.target.value))} />
        <label className="flex items-center gap-2"><input type="checkbox" checked={isActive} onChange={(e)=>setIsActive(e.target.checked)} /> Active</label>
        <button className="px-4 py-2 bg-cyan-600" onClick={save}>Save</button>
      </div>
      <table className="w-full text-left">
        <thead><tr><th>Category</th><th>Passing</th><th>Time</th><th>Active</th></tr></thead>
        <tbody>
          {configs.map(c => (
            <tr key={c.id}><td>{c.category}</td><td>{c.passingScore}</td><td>{c.timeLimit||'-'}</td><td>{String(c.isActive)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminConfig;

