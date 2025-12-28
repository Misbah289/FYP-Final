import React, { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaHome, 
  FaRocket, 
  FaSignInAlt, 
  FaUserPlus,
  FaSearch,
  FaUserTie,
  FaPlusCircle,
  FaComments
} from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const [homePath, setHomePath] = useState('/');
  const [userRole, setUserRole] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const navigate = useNavigate();

//  useEffect(() => {
//   const updateRole = () => {
//     const userData = JSON.parse(localStorage.getItem("userData"));
//     const role = userData?.role;

//     setUserRole(role);

//     if (role === "employer") {
//       setHomePath("/employer-dashboard");
//     } else if (role === "candidate") {
//       setHomePath("/candidate-dashboard");
//     } else {
//       setHomePath("/");
//     }
//   };

//   updateRole(); // Call on mount

//   window.addEventListener("userDataUpdated", updateRole);

//   return () => {
//     window.removeEventListener("userDataUpdated", updateRole);
//   };
// }, []);


useEffect(() => {
  const updateRole = () => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    const role = userData?.role;

    setUserRole(role);
    setIsLoggedIn(!!userData); // check if user is logged in

    if (role === "employer") {
      setHomePath("/employer-dashboard");
    } else if (role === "candidate") {
      setHomePath("/candidate-dashboard");
    } else {
      setHomePath("/");
    }
  };

  updateRole(); // Call on mount

  window.addEventListener("userDataUpdated", updateRole);

  return () => {
    window.removeEventListener("userDataUpdated", updateRole);
  };
}, []);


const isGuest = !userRole;

const navItems = [
  { name: 'Home', icon: <FaHome />, path: homePath },
  { name: 'Features', icon: <FaRocket />, path: '/features' },
  ...((userRole === 'candidate' || isGuest) ? [{ name: 'Job Search', icon: <FaSearch />, path: '/job-market' }] : []),
  ...((userRole === 'employer' || isGuest) ? [{ name: 'Post Job', icon: <FaPlusCircle />, path: '/post-job' }] : []),
  { name: 'Employers', icon: <FaUserTie />, path: '/employers' },
  ...(isLoggedIn ? [{ name: 'Chat', icon: <FaComments />, path: '/chat' }] : [])
];

const handleLogout = () => {
  localStorage.removeItem("userData"); // clear user data
  setUserRole(null);
  setIsLoggedIn(false);
  navigate("/login"); // redirect to login
};


  return (
    <nav 
      className="navbar navbar-scrolled sticky top-0 z-50 shadow-lg"
    >
      <div className="navbar-container flex justify-between px-7 py-4 gap-10 text-black bg-white border-b border-gray-200">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link to="/" className="navbar-logo font-bold text-[1.6rem]">
            <span className="text-cyan-400">IT</span> Catalyst
          </Link>
        </motion.div>

        <ul className="nav-menu flex gap-10 items-center">
          {navItems.map((item, index) => (
            <motion.li 
              key={item.name}
              className="nav-item"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.1 }}
            >
              <Link to={item.path} className="nav-link flex items-center gap-2">
                <span className="text-cyan-400">{item.icon}</span>
                {item.name}
              </Link>
            </motion.li>
          ))}
          {/* <motion.li 
            className="nav-item"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.1 }}
          >
            <Link to="/login" className="nav-link login-btn bg-[#0891b2] text-white py-2 px-3 rounded flex items-center gap-2">
              <span className="text-cyan-400"><FaSignInAlt /></span>
              Login
            </Link>
          </motion.li>
          <motion.li 
            className="nav-item"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            whileHover={{ scale: 1.1 }}
          >
            <Link to="/signup" className="nav-link signup-btn bg-[#0891b2] text-white py-2 px-3 rounded flex items-center gap-2">
              <span className="text-cyan-400"><FaUserPlus /></span>
              Sign Up
            </Link>
          </motion.li> */}

{isLoggedIn ? (
  <motion.li
    className="nav-item"
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.6 }}
    whileHover={{ scale: 1.1 }}
  >
    <button
      onClick={handleLogout}
      className="nav-link logout-btn bg-red-500 text-white py-2 px-3 rounded flex items-center gap-2"
    >
      <span className="text-white"><FaSignInAlt /></span>
      Logout
    </button>
  </motion.li>
) : (
  <>
    <motion.li
      className="nav-item"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      whileHover={{ scale: 1.1 }}
    >
      <Link to="/login" className="nav-link login-btn bg-[#0891b2] text-white py-2 px-3 rounded flex items-center gap-2">
        <span className="text-cyan-400"><FaSignInAlt /></span>
        Login
      </Link>
    </motion.li>
    <motion.li
      className="nav-item"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
      whileHover={{ scale: 1.1 }}
    >
      <Link to="/signup" className="nav-link signup-btn bg-[#0891b2] text-white py-2 px-3 rounded flex items-center gap-2">
        <span className="text-cyan-400"><FaUserPlus /></span>
        Sign Up
      </Link>
    </motion.li>
  </>
)}


        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
