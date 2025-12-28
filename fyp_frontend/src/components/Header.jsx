import React from 'react';

const Header = () => {
  return (
    <header style={{ padding: '10px', backgroundColor: '#282c34', color: 'white' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        
        {/* Logo */}
        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>My Logo</div>

        {/* Navigation Links */}
        <nav>
          <ul style={{ display: 'flex', listStyle: 'none', gap: '20px' }}>
            <li><a href="#home" style={{ color: 'white', textDecoration: 'none' }}>Employer Registration</a></li>
            <li><a href="#about" style={{ color: 'white', textDecoration: 'none' }}>candidate profile creation </a></li>
            <li><a href="#services" style={{ color: 'white', textDecoration: 'none' }}>Resume parsing</a></li>
            <li><a href="#contact" style={{ color: 'white', textDecoration: 'none' }}>Job Search</a></li>
            <li><a href="#blog" style={{ color: 'white', textDecoration: 'none' }}>AI-based testing</a></li>
  
          </ul>
        </nav>

        {/* Buttons */}
        <div className='flex gap-4'>
          <button className='bg-blue-500 text-white px-4 py-2 rounded-md'>Button 1</button>
          <button className='bg-blue-500 text-white px-4 py-2 rounded-md'>Button 2</button>
      
        </div>
      </div>
    </header>
  );
};

export default Header;
