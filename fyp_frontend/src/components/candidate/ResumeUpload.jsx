import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaFilePdf, FaFileWord, FaTrash, FaUpload, FaCheckCircle, FaDownload } from 'react-icons/fa';

const ResumeUpload = () => {
  const [resumeInfo, setResumeInfo] = useState(() => {
    return JSON.parse(localStorage.getItem('candidateResume')) || null;
  });
  const [fileName, setFileName] = useState('');
  const [uploadDate, setUploadDate] = useState('');

  useEffect(() => {
    if (resumeInfo) {
      setFileName(resumeInfo.fileName);
      setUploadDate(resumeInfo.uploadDate);
    }
  }, [resumeInfo]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      const fileData = {
        fileName: file.name,
        uploadDate: new Date().toLocaleDateString(),
        fileSize: (file.size / 1024).toFixed(2) + ' KB'
      };

      localStorage.setItem('candidateResume', JSON.stringify(fileData));
      setResumeInfo(fileData);
    }
  };

  const handleRemove = () => {
    if (window.confirm('Are you sure you want to remove your resume?')) {
      localStorage.removeItem('candidateResume');
      setResumeInfo(null);
    }
  };

  const getFileIcon = () => {
    if (fileName.endsWith('.pdf')) {
      return <FaFilePdf className="text-4xl text-red-500" />;
    } else if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) {
      return <FaFileWord className="text-4xl text-blue-500" />;
    }
    return <FaFilePdf className="text-4xl text-gray-500" />;
  };

  return (
    <div className="bg-gray-700/30 border border-gray-600 p-6 rounded-xl">
      <h2 className="text-xl font-bold mb-4 text-white flex items-center gap-2">
        <FaUpload className="text-cyan-400" /> Resume Management
      </h2>

      {resumeInfo ? (
        <motion.div 
          className="space-y-4"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="bg-gray-800/50 border border-gray-600 rounded-lg p-4">
            <div className="flex items-start gap-4">
              <div className="mt-1">
                {getFileIcon()}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white flex items-center gap-2">
                      {fileName}
                      <FaCheckCircle className="text-green-400 text-sm" />
                    </h3>
                    <p className="text-sm text-gray-400 mt-1">
                      Uploaded: {uploadDate}
                    </p>
                    {resumeInfo.fileSize && (
                      <p className="text-sm text-gray-400">
                        Size: {resumeInfo.fileSize}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRemove}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg transition-all font-medium flex items-center justify-center gap-2"
            >
              <FaTrash /> Remove Resume
            </motion.button>
            <motion.label
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-3 rounded-lg transition-all font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <FaUpload /> Replace
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </motion.label>
          </div>
        </motion.div>
      ) : (
        <motion.div 
          className="text-center py-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="bg-gray-800/50 border-2 border-dashed border-gray-600 hover:border-cyan-500/50 rounded-xl p-8 transition-all">
            <FaUpload className="text-5xl text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Upload Your Resume</h3>
            <p className="text-sm text-gray-400 mb-4">
              Supported formats: PDF, DOC, DOCX (Max 5MB)
            </p>
            <motion.label
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-6 py-3 rounded-lg transition-all font-medium cursor-pointer"
            >
              Choose File
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </motion.label>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ResumeUpload;
