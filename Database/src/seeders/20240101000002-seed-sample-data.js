'use strict';
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if employer user already exists
    const [existingEmployer] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) as count FROM users WHERE email = 'employer@example.com'"
    );
    
    // Check if candidate user already exists
    const [existingCandidate] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) as count FROM users WHERE email = 'candidate@example.com'"
    );

    if (existingEmployer[0].count === '0' || existingCandidate[0].count === '0') {
      // Hash passwords
      const employerPassword = await bcrypt.hash('Employer@123', 10);
      const candidatePassword = await bcrypt.hash('Candidate@123', 10);

      const usersToInsert = [];
      
      if (existingEmployer[0].count === '0') {
        usersToInsert.push({
          name: 'John Employer',
          email: 'employer@example.com',
          password_hash: employerPassword,
          role: 'employer',
          status: 'active',
          created_at: new Date(),
          updated_at: new Date()
        });
      }
      
      if (existingCandidate[0].count === '0') {
        usersToInsert.push({
          name: 'Jane Candidate',
          email: 'candidate@example.com',
          password_hash: candidatePassword,
          role: 'candidate',
          status: 'active',
          created_at: new Date(),
          updated_at: new Date()
        });
      }

      if (usersToInsert.length > 0) {
        await queryInterface.bulkInsert('users', usersToInsert, {});
      }

      const [employerRows] = await queryInterface.sequelize.query(
        "SELECT id FROM users WHERE email = 'employer@example.com'"
      );
      const [candidateRows] = await queryInterface.sequelize.query(
        "SELECT id FROM users WHERE email = 'candidate@example.com'"
      );
      var employerUserId = employerRows[0]?.id;
      var candidateUserId = candidateRows[0]?.id;
    }

    if (typeof employerUserId === 'undefined' || typeof candidateUserId === 'undefined') {
      const [employerRows2] = await queryInterface.sequelize.query(
        "SELECT id FROM users WHERE email = 'employer@example.com'"
      );
      const [candidateRows2] = await queryInterface.sequelize.query(
        "SELECT id FROM users WHERE email = 'candidate@example.com'"
      );
      var employerUserId = employerRows2[0]?.id;
      var candidateUserId = candidateRows2[0]?.id;
    }

    // Check if employer profile already exists
    const [existingEmployerProfile] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) as count FROM employer_profiles WHERE user_id = (SELECT id FROM users WHERE email = 'employer@example.com')"
    );
    
    if (existingEmployerProfile[0].count === '0') {
      await queryInterface.bulkInsert('employer_profiles', [
        {
          user_id: employerUserId,
          company_name: 'Tech Solutions Inc.',
          about: 'A leading technology company specializing in software development and IT solutions.',
          logo_url: null,
          website: 'https://techsolutions.example.com',
          created_at: new Date(),
          updated_at: new Date()
        }
      ], {});
    }

    const [employerProfileRows] = await queryInterface.sequelize.query(
      'SELECT id FROM employer_profiles WHERE user_id = ' + employerUserId
    );
    var employerProfileId = employerProfileRows[0]?.id;

    // Check if candidate profile already exists
    const [existingCandidateProfile] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) as count FROM candidate_profiles WHERE user_id = ' + candidateUserId
    );
    
    if (existingCandidateProfile[0].count === '0') {
      const educationData = [
        {
          degree: 'Bachelor of Science in Computer Science',
          institution: 'University of Technology',
          year: '2020',
          field: 'Computer Science'
        }
      ];
      
      const experienceData = [
        {
          title: 'Full Stack Developer',
          company: 'Previous Company',
          duration: '2 years',
          description: 'Developed web applications using React and Node.js'
        }
      ];

      const educationJson = JSON.stringify(educationData);
      const experienceJson = JSON.stringify(experienceData);

      const escapedEducationJson = educationJson.replace(/'/g, "''");
      const escapedExperienceJson = experienceJson.replace(/'/g, "''");

      await queryInterface.sequelize.query(
        `INSERT INTO candidate_profiles (user_id, skills, education, experience, resume_url, created_at, updated_at)
         VALUES (
           ${candidateUserId},
           'JavaScript, Node.js, React, PostgreSQL, Express.js',
           '${escapedEducationJson}'::jsonb,
           '${escapedExperienceJson}'::jsonb,
           NULL,
           NOW(),
           NOW()
         )`
      );
    }

    // Check if job already exists
    const [existingJob] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) as count FROM jobs WHERE title = 'Senior Full Stack Developer' AND employer_id = " + employerProfileId
    );
    
    if (existingJob[0].count === '0') {
      await queryInterface.bulkInsert('jobs', [
        {
          employer_id: employerProfileId,
          title: 'Senior Full Stack Developer',
          description: 'We are looking for an experienced Full Stack Developer to join our team. The ideal candidate should have strong experience with React, Node.js, and PostgreSQL.',
          location: 'Remote',
          salary_range: '$80,000 - $120,000',
          type: 'full-time',
          status: 'active',
          created_at: new Date(),
          updated_at: new Date()
        }
      ], {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('jobs', null, {});
    await queryInterface.bulkDelete('candidate_profiles', null, {});
    await queryInterface.bulkDelete('employer_profiles', null, {});
    await queryInterface.bulkDelete('users', { 
      email: {
        [Sequelize.Op.in]: ['employer@example.com', 'candidate@example.com']
      }
    }, {});
  }
};

