import React from 'react';

const TeamSection = () => {
  const teamMembers = [
    { name: 'Misbah Hassan' },
    { name: 'Saima Bibi' },
    { name: 'Aasia Bibi' }
  ];

  return (
    <div className="min-h-screen bg-[#0b1e3f] text-white px-8 py-4">
    
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
          Our Team
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
            <div 
              key={index}
              className="bg-white rounded-lg shadow-lg p-6 transition-transform duration-300 hover:scale-105"
            >
              <div className="text-center">
                <div className="mb-4">
                  {/* Placeholder for profile image */}
                  <div className="mx-auto h-32 w-32 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-500 text-2xl">👤</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900">
                  {member.name}
                </h3>
                {/* Optional: Add position/role here */}
                {/* <p className="text-gray-600 mt-2">Position/Role</p> */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamSection;