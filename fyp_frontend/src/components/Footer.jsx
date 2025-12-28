import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaTwitter, FaLinkedin, FaGithub, FaFacebook, FaEnvelope, FaPhone, FaMapMarkerAlt } from "react-icons/fa";

const Footer = () => {
  const footerLinks = {
    "For Job Seekers": [
      { name: "Browse Jobs", path: "/job-market" },
      { name: "Create Profile", path: "/signup" },
      { name: "Career Advice", path: "/feature/career-advice" },
      { name: "Success Stories", path: "/feature/success-stories" },
    ],
    "For Employers": [
      { name: "Post a Job", path: "/post-job" },
      { name: "Employer Dashboard", path: "/employer-dashboard" },
      { name: "Pricing Plans", path: "/feature/pricing" },
      { name: "Hire Talent", path: "/feature/hire-talent" },
    ],
    "Company": [
      { name: "About Us", path: "/about" },
      { name: "Features", path: "/features" },
      { name: "Contact Us", path: "/contact" },
      { name: "Blog", path: "/blog" },
    ],
    "Support": [
      { name: "Help Center", path: "/help" },
      { name: "Terms of Service", path: "/terms" },
      { name: "Privacy Policy", path: "/privacy" },
      { name: "FAQ", path: "/faq" },
    ],
  };

  const socialLinks = [
    { icon: FaTwitter, url: "#", color: "hover:text-blue-400" },
    { icon: FaLinkedin, url: "#", color: "hover:text-blue-600" },
    { icon: FaGithub, url: "#", color: "hover:text-gray-400" },
    { icon: FaFacebook, url: "#", color: "hover:text-blue-500" },
  ];

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white border-t border-gray-700">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 mb-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-4">
              <h3 className="text-3xl font-bold">
                <span className="text-cyan-400">IT</span> Catalyst
              </h3>
            </Link>
            <p className="text-gray-400 mb-4 leading-relaxed">
              Revolutionizing recruitment with AI-powered automation. Connect talented professionals with amazing opportunities.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <FaEnvelope className="text-cyan-400" />
                <span>support@itcatalyst.com</span>
              </div>
              <div className="flex items-center gap-2">
                <FaPhone className="text-cyan-400" />
                <span>+92 300 1234567</span>
              </div>
              <div className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-cyan-400" />
                <span>Karachi, Pakistan</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-4 mt-6">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`text-gray-400 ${social.color} transition-colors`}
                >
                  <social.icon className="text-xl" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links Sections */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-lg font-semibold mb-4 text-cyan-400">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="text-gray-400 hover:text-cyan-400 transition-colors text-sm"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Section */}
        <div className="border-t border-gray-700 pt-8 mb-8">
          <div className="max-w-md mx-auto text-center">
            <h4 className="text-xl font-semibold mb-2 text-white">Stay Updated</h4>
            <p className="text-gray-400 mb-4 text-sm">
              Subscribe to our newsletter for the latest jobs and career tips
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-all"
              >
                Subscribe
              </motion.button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} IT Catalyst. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link to="/terms" className="text-gray-400 hover:text-cyan-400 transition-colors">
              Terms
            </Link>
            <Link to="/privacy" className="text-gray-400 hover:text-cyan-400 transition-colors">
              Privacy
            </Link>
            <Link to="/cookies" className="text-gray-400 hover:text-cyan-400 transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
