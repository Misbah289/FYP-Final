'use strict';
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if roles already exist
    const [existingRoles] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) as count FROM roles'
    );
    
    if (existingRoles[0].count === '0') {
      await queryInterface.bulkInsert('roles', [
        {
          id: 1,
          name: 'admin'
        },
        {
          id: 2,
          name: 'employer'
        },
        {
          id: 3,
          name: 'candidate'
        }
      ], {});
    }

    // Check if admin user already exists
    const [existingAdmin] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) as count FROM users WHERE email = 'admin@example.com'"
    );
    
    if (existingAdmin[0].count === '0') {
      // Hash password for admin user
      const hashedPassword = await bcrypt.hash('Admin@123', 10);

      // Create admin user
      await queryInterface.bulkInsert('users', [
        {
          id: 1,
          name: 'Admin User',
          email: 'admin@example.com',
          password_hash: hashedPassword,
          role: 'admin',
          status: 'active',
          created_at: new Date(),
          updated_at: new Date()
        }
      ], {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', { email: 'admin@example.com' }, {});
    await queryInterface.bulkDelete('roles', null, {});
  }
};

