/**
 * Fix PostgreSQL Sequences
 * Resets auto-increment sequences to match the current max ID in tables
 * Should be called at server startup to fix sequence sync issues
 */

const { sequelize } = require('../config/database');

/**
 * Reset sequence for a table to match the current max ID
 * @param {string} tableName - Name of the table
 * @param {string} idColumn - Name of the ID column (default: 'id')
 * @returns {Promise<void>}
 */
const resetSequence = async (tableName, idColumn = 'id') => {
  try {
    const [results] = await sequelize.query(`
      SELECT setval(
        pg_get_serial_sequence('${tableName}', '${idColumn}'),
        COALESCE((SELECT MAX(${idColumn}) FROM ${tableName}), 1),
        true
      ) as nextval;
    `);
    console.log(`[SEQUENCE] ✅ Reset sequence for ${tableName}.${idColumn}`);
  } catch (error) {
    console.error(`[SEQUENCE] ❌ Error resetting sequence for ${tableName}:`, error.message);
  }
};

/**
 * Fix all sequences for main tables
 * @returns {Promise<void>}
 */
const fixAllSequences = async () => {
  try {
    console.log('[SEQUENCE] Fixing PostgreSQL sequences...');
    
    // Fix sequences for all tables with auto-increment IDs
    await resetSequence('users', 'id');
    await resetSequence('roles', 'id');
    await resetSequence('employer_profiles', 'id');
    await resetSequence('candidate_profiles', 'id');
    await resetSequence('jobs', 'id');
    await resetSequence('applications', 'id');
    await resetSequence('payments', 'id');
    
    console.log('[SEQUENCE] ✅ All sequences fixed');
  } catch (error) {
    console.error('[SEQUENCE] Error fixing sequences:', error);
    // Don't throw - allow server to start even if sequence fix fails
  }
};

module.exports = { fixAllSequences, resetSequence };

