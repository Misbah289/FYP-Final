import React from 'react'
import { Link } from 'react-router-dom'

const HeroSection = () => {
  return (
   
    <>
   <div className="min-h-screen bg-gray-900 text-gray-100 p-8">
        {/* Header Section */} 
      <div className='flex justify-center items-center bg-white text-gray-950 py-4  w-screen   gap-4 container mx-auto text-xl '>
   
  <Link to="/about">about</Link>
  <Link to="/post-job">Post job</Link>
  <Link to="/admin">Admin</Link>
  <Link to="/employees">Employees</Link>
  <Link to="/login" className="bg-blue-500 text-white px-4 py-2 rounded">Login</Link>
  <Link to="/signup" className="bg-blue-500 text-white px-4 py-2 rounded">signup</Link>

      </div>
    </div>

    <br></br><br></br><br></br>
    <div>
    <h1 className='font-0 text-8xl -mt-4
    '>Welcome to <br></br>IT Catalyst with<br></br>
   Streamline recruitment <br></br> 
    </h1>
  </div>
  </div>

  </>

  )
}

export default HeroSection
