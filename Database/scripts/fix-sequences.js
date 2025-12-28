/**
 * Manual Script to Fix PostgreSQL Sequences
 * Run this if sequences are out of sync: node scripts/fix-sequences.js
 */

require('dotenv').config();
const { sequelize } = require('../src/config/database');
const { fixAllSequences } = require('../src/utils/fixSequences');

async function main() {
  try {
    console.log('🔧 Fixing PostgreSQL sequences...');
    
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    
    await fixAllSequences();
    
    console.log('✅ All sequences fixed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing sequences:', error);
    process.exit(1);
  }
}

main();

