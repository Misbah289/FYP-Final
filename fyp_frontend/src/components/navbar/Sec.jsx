import React from 'react';

const JobPortal = () => {
  return (
    <div className="min-h-screen bg-[#0b1e3f] text-white px-8 py-4">
      
      {/* Navigation Bar */}
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-600">Job Portal</div>
          <div className="flex space-x-6">
            <a href="/" className="hover:text-blue-600">HOME</a>
            <a href="/post-job" className="hover:text-blue-600">Post Job</a>
            <a href="/admin" className="hover:text-blue-600">Admin</a>
            <a href="/employees" className="hover:text-blue-600">Employees</a>
            <a href="/login" className="text-blue-600 hover:underline">Login/Register</a>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-center">Popular JOBS</h1>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            Project Manager
          </button>
          <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            AI Engineering
          </button>
          <button className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            Web Design
          </button>
          <button className="bg-red-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            App Development
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:opacity-80">
            Communication
          </button>
          <button className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            Graphic Design
          </button>
          <button className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            UI/UX Design
          </button>
          <button className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            Customer Services
          </button>
          <button className="bg-teal-500 text-white px-4 py-2 rounded-lg hover:opacity-80">
            Marketing
          </button>
          <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:opacity-80">
            Accounting
          </button>
        </div>
      </main>
    </div>
  );
};

export default JobPortal;