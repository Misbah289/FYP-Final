/**
 * Create Database Script
 * Creates the IT-Catalyst database if it doesn't exist
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

async function createDatabase() {
  try {
    // Connect to default postgres database
    const adminSequelize = new Sequelize('postgres', process.env.DB_USER, process.env.DB_PASS, {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      dialect: 'postgres',
      logging: false
    });

    console.log('Connecting to PostgreSQL...');
    await adminSequelize.authenticate();
    console.log('✅ Connected to PostgreSQL');

    // Create database
    const dbName = process.env.DB_NAME;
    console.log(`Creating database "${dbName}"...`);
    
    await adminSequelize.query(`CREATE DATABASE "${dbName}";`);
    console.log(`✅ Database "${dbName}" created successfully!`);

    await adminSequelize.close();
    process.exit(0);
  } catch (error) {
    if (error.original) {
      // PostgreSQL error codes
      if (error.original.code === '42P04') {
        console.log(`✅ Database "${process.env.DB_NAME}" already exists!`);
        process.exit(0);
      } else {
        console.error('❌ Error:', error.original.message);
        console.error('Code:', error.original.code);
      }
    } else {
      console.error('❌ Error:', error.message);
    }
    process.exit(1);
  }
}

createDatabase();

