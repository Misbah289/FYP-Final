import React from 'react';
import { motion } from 'framer-motion';

const TeamSection = () => {
  const teamMembers = [
    { name: 'Misbah Hassan' },
    { name: 'Saima Bibi' },
    { name: 'Aasia Bibi' },
  ];

  return (
    <section className="relative py-20 text-center text-white">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-cyan-500/10"
            style={{
              width: `${Math.random() * 300 + 100}px`,
              height: `${Math.random() * 300 + 100}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              filter: 'blur(40px)',
              transform: `rotate(${Math.random() * 360}deg)`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          className="text-4xl font-bold mb-20 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Our <span className="text-cyan-400">Team</span>
        </motion.h2>

        <div className="flex justify-center gap-20 md:gap-32 flex-wrap">
          {teamMembers.map((member, index) => (
            <motion.div 
              key={index} 
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
            >
              <div className="w-40 h-40 bg-gradient-to-br from-cyan-500/80 via-blue-500/80 to-fuchsia-600/80 rounded-full border-4 border-cyan-400/50 shadow-xl shadow-cyan-500/30 hover:shadow-cyan-500/50 transform hover:scale-105 transition-all duration-300"></div>
              <span className="mt-6 px-6 py-2 bg-transparent border-2 border-cyan-400/50 rounded-full text-base text-white hover:bg-cyan-500/10 transition-colors duration-300">
                {member.name}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection; 