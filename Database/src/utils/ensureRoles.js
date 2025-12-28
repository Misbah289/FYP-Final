/**
 * Ensure Roles Exist
 * Creates default roles in the database if they don't exist
 * Should be called at server startup
 */

const { Role } = require('../models');

const defaultRoles = ['admin', 'employer', 'candidate'];

/**
 * Ensure all default roles exist in the database
 * @returns {Promise<void>}
 */
const ensureRoles = async () => {
  try {
    console.log('[ROLES] Checking if default roles exist...');
    
    for (const roleName of defaultRoles) {
      const [role, created] = await Role.findOrCreate({
        where: { name: roleName },
        defaults: { name: roleName }
      });
      
      if (created) {
        console.log(`[ROLES] ✅ Created role: ${roleName}`);
      } else {
        console.log(`[ROLES] ✅ Role already exists: ${roleName}`);
      }
    }
    
    console.log('[ROLES] All default roles are ready');
  } catch (error) {
    console.error('[ROLES] Error ensuring roles exist:', error);
    console.error('[ROLES] Error details:', error.message);
    // Don't throw - allow server to start even if roles check fails
    // Roles might not be critical if User model uses string role field
  }
};

module.exports = { ensureRoles };

