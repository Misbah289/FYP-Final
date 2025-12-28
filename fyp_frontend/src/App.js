// src/App.js
import React, { useEffect } from "react";
import { BrowserRouter as Router } from 'react-router-dom';
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/Footer";
import AppRoutes from './routes/AppRoutes';
import ScrollToTop from './components/ScrollToTop';
import './App.css';


const App = () => {
  // Remove loading screen once React loads`
  useEffect(() => {
    const loader = document.querySelector('.app-loading');
    if (loader) {
      loader.style.display = 'none';
    }
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <div className="app">
        <Navbar />
        <main className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
          <AppRoutes />
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
