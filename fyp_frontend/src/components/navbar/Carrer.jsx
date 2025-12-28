import { Link } from 'react-router-dom';

export default function CareerMap() {
    return (
      <div className=" bg-gray-900 text-gray-100 p-8">
        {/* Header Section */}
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
            Careermap
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Your career companion - access the latest job listings, create a standout job profile,
            and land your dream job
          </p>
        </header>
  
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8 max-w-7xl mx-auto mb-12">
          {/* Help & Support Section */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Help & Support</h3>
            <ul className="space-y-2">
              {['Employers', 'Job Seekers', 'Blog', 'Products'].map((item) => (
                <li key={item}>
                  <Link to={`/${item.toLowerCase().replace(' ', '-')}`} className="text-gray-300 hover:text-cyan-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
  
          {/* Resources Section */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              {['Post a job', 'Browse Jobs', 'Salary Tools', 'Support Centre'].map((item) => (
                <li key={item}>
                  <Link to={`/${item.toLowerCase().replace(' ', '-')}`} className="text-gray-300 hover:text-cyan-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
  
          {/* Career Tools Section */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Career Tools</h3>
            <ul className="space-y-2">
              {['Career Advice', 'User Guides', 'Success Stories', 'Pricing plans'].map((item) => (
                <li key={item}>
                  <Link to={`/${item.toLowerCase().replace(' ', '-')}`} className="text-gray-300 hover:text-cyan-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
  
          {/* Company Section */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              {['Contact Us', 'Company Profile', 'Employer Login', 'Search Jobs'].map((item) => (
                <li key={item}>
                  <Link to={`/${item.toLowerCase().replace(' ', '-')}`} className="text-gray-300 hover:text-cyan-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
  
        {/* Footer */}
        <div className="text-center border-t border-gray-800 pt-8">
          <p className="text-gray-400">
            © {new Date().getFullYear()} Careermap. All rights reserved.
          </p>
        </div>
      </div>
    );
  }