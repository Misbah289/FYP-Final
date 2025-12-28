// import React from 'react';

// const countries = [
//   {
//     flag: '🇺🇸',
//     name: 'United States',
//     code: 'US',
//     description: 'A land of opportunity with a diverse job market and a wide range of industries offering countless career paths.',
//     jobs: '450,000+',
//     level: 'High',
//   },
//   {
//     flag: '🇨🇦',
//     name: 'Canada',
//     code: 'CA',
//     description: 'Known for its high quality of life and friendly immigration policies, offers job opportunities across various sectors.',
//     jobs: '200,000+',
//     level: 'Moderate',
//   },
//   {
//     flag: '🇬🇧',
//     name: 'United Kingdom',
//     code: 'GB',
//     description: 'With its thriving financial sector and growing tech industry, presents many jobs for professionals and graduates alike.',
//     jobs: '270,000+',
//     level: 'High',
//   },
//   {
//     flag: '🇰🇷',
//     name: 'United South Korea',
//     code: 'KR',
//     description: 'Innovative technology industry and strong manufacturing sector provide a wealth of jobs for skilled workers.',
//     jobs: '180,000+',
//     level: 'Steady',
//   },
//   {
//     flag: '🇩🇪',
//     name: 'Germany',
//     code: 'DE',
//     description: 'Germany boasts a robust economy with high job market demand in engineering, manufacturing, and IT sectors.',
//     jobs: '450,000+',
//     level: 'Rapid',
//   },
//   {
//     flag: '🇦🇺',
//     name: 'Australia',
//     code: 'AU',
//     description: 'Australia offers a vibrant job market, particularly in healthcare and education, with excellent work-life balance.',
//     jobs: '150,000+',
//     level: 'Steady',
//   },
// ];

// const JobSeekersPage = () => {
//   return (
//     <div className="min-h-screen bg-gradient-to-b from-gray-900 to-slate-800 text-white">
//       {/* Navbar */}
//       <nav className="flex justify-between items-center px-8 py-4 bg-gray-900 border-b border-gray-700">
//         <div className="text-2xl font-bold">🌐</div>
//         <div className="flex space-x-6 text-sm font-medium">
//           <a href="#" className="hover:text-cyan-400">HOME</a>
//           <a href="#" className="hover:text-cyan-400">Post Job</a>
//           <a href="#" className="hover:text-cyan-400">Admin</a>
//           <a href="#" className="hover:text-cyan-400">Employees</a>
//         </div>
//         <button className="bg-white text-gray-800 px-4 py-1 rounded-md text-sm font-semibold hover:bg-gray-200 border border-gray-300">
//           Login/Register
//         </button>
//       </nav>

//       {/* Title */}
//       <div className="text-center my-10">
//         <h1 className="text-4xl font-bold">
//           Countries for <span className="text-cyan-400">Job Seekers</span>
//         </h1>
//       </div>

//       {/* Country Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-8 pb-16">
//         {countries.map((country, index) => (
//           <div key={index} className="bg-gray-700 rounded-xl p-6 space-y-4 shadow-md hover:shadow-lg transition">
//             <div className="flex items-center space-x-2">
//               <span className="text-2xl">{country.flag}</span>
//               <h2 className="text-lg font-bold">{country.name} <span className="text-sm font-normal text-gray-300">{country.code}</span></h2>
//             </div>
//             <p className="text-sm text-gray-200">{country.description}</p>
//             <div className="flex items-center justify-between text-sm font-medium">
//               <div className="flex items-center space-x-1">
//                 <span>📈</span>
//                 <span>{country.jobs}</span>
//               </div>
//               <div className="flex items-center space-x-1">
//                 <span>💼</span>
//                 <span>{country.level}</span>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default JobSeekersPage;
