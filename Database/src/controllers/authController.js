/**
 * Authentication Controller
 * Handles all authentication-related operations
 */

const bcrypt = require('bcryptjs');
const { User, Role, EmployerProfile, CandidateProfile } = require('../models');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} = require('../utils/jwt');

// In-memory store for refresh tokens (in production, use Redis or database)
const refreshTokens = new Set();

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    console.log('[REGISTER] Attempting to register user:', { name, email, role });

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, email, password, and role are required'
      });
    }

    // Validate role
    const validRoles = ['admin', 'employer', 'candidate'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
      });
    }

    // Verify role exists in database (optional check for data consistency)
    try {
      const roleExists = await Role.findOne({ where: { name: role } });
      if (!roleExists) {
        console.warn(`[REGISTER] Warning: Role '${role}' not found in roles table, but continuing with registration`);
      }
    } catch (roleError) {
      console.warn('[REGISTER] Could not check role in database:', roleError.message);
      // Continue with registration even if role check fails
    }

    // Check if user already exists
    try {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        console.log('[REGISTER] User already exists:', email);
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
    } catch (dbError) {
      console.error('[REGISTER] Database error checking existing user:', dbError);
      console.error('[REGISTER] Error details:', {
        name: dbError.name,
        message: dbError.message,
        original: dbError.original?.message
      });
      
      // Check if it's a connection error
      if (dbError.name === 'SequelizeConnectionError' || dbError.name === 'SequelizeConnectionRefusedError') {
        return res.status(500).json({
          success: false,
          message: 'Database connection failed. Please ensure PostgreSQL is running and database is accessible.',
          error: process.env.NODE_ENV === 'development' ? dbError.message : undefined
        });
      }
      
      return res.status(500).json({
        success: false,
        message: 'Database error while checking user',
        error: process.env.NODE_ENV === 'development' ? dbError.message : undefined
      });
    }

    // Hash password
    let passwordHash;
    try {
      passwordHash = await bcrypt.hash(password, 10);
      console.log('[REGISTER] Password hashed successfully');
    } catch (hashError) {
      console.error('[REGISTER] Error hashing password:', hashError);
      return res.status(500).json({
        success: false,
        message: 'Error processing password',
        error: process.env.NODE_ENV === 'development' ? hashError.message : undefined
      });
    }

    // Create user
    let user;
    try {
      user = await User.create({
        name,
        email,
        passwordHash,
        role,
        status: 'active'
      });
      console.log('[REGISTER] User created successfully:', { id: user.id, email: user.email, role: user.role });
    } catch (createError) {
      console.error('[REGISTER] Error creating user:', createError);
      
      // Handle Sequelize validation errors
      if (createError.name === 'SequelizeValidationError') {
        const errors = createError.errors.map(err => ({
          field: err.path,
          message: err.message
        }));
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors
        });
      }
      
      // Handle unique constraint violation
      if (createError.name === 'SequelizeUniqueConstraintError') {
        // Check if it's an email constraint or ID constraint
        const isEmailConstraint = createError.errors?.some(err => err.path === 'email') || 
                                  createError.fields?.email;
        const isIdConstraint = createError.errors?.some(err => err.path === 'id') || 
                               createError.fields?.id;
        
        if (isEmailConstraint) {
          return res.status(409).json({
            success: false,
            message: 'Email already exists'
          });
        } else if (isIdConstraint) {
          // Sequence out of sync - try to fix it
          console.error('[REGISTER] Sequence out of sync error. Attempting to fix...');
          try {
            const { resetSequence } = require('../utils/fixSequences');
            await resetSequence('users', 'id');
            console.log('[REGISTER] Sequence fixed. Please try registration again.');
          } catch (fixError) {
            console.error('[REGISTER] Could not fix sequence:', fixError);
          }
          
          return res.status(500).json({
            success: false,
            message: 'Database sequence error. Please try again or contact support.',
            error: process.env.NODE_ENV === 'development' ? 'Sequence out of sync - restart server to auto-fix' : undefined
          });
        } else {
          return res.status(409).json({
            success: false,
            message: 'Unique constraint violation',
            error: process.env.NODE_ENV === 'development' ? createError.message : undefined
          });
        }
      }
      
      // Handle database errors
      if (createError.name === 'SequelizeDatabaseError') {
        return res.status(500).json({
          success: false,
          message: 'Database error occurred',
          error: process.env.NODE_ENV === 'development' ? createError.message : undefined
        });
      }

      // Generic error
      return res.status(500).json({
        success: false,
        message: 'Error creating user account',
        error: process.env.NODE_ENV === 'development' ? createError.message : undefined
      });
    }

    // Create profile based on role
    try {
      if (role === 'employer') {
        await EmployerProfile.create({
          userId: user.id,
          companyName: `${name}'s Company`,
          about: null,
          logoUrl: null,
          website: null
        });
        console.log('[REGISTER] Employer profile created for user:', user.id);
      } else if (role === 'candidate') {
        await CandidateProfile.create({
          userId: user.id,
          skills: null,
          education: [],
          experience: [],
          resumeUrl: null
        });
        console.log('[REGISTER] Candidate profile created for user:', user.id);
      }
    } catch (profileError) {
      console.error('[REGISTER] Error creating profile:', profileError);
      // Don't fail registration if profile creation fails, but log it
      console.warn('[REGISTER] User created but profile creation failed. User ID:', user.id);
    }

    // Generate tokens
    let accessToken, refreshToken;
    try {
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };

      accessToken = generateAccessToken(tokenPayload);
      refreshToken = generateRefreshToken(tokenPayload);

      // Store refresh token
      refreshTokens.add(refreshToken);
      console.log('[REGISTER] Tokens generated successfully');
    } catch (tokenError) {
      console.error('[REGISTER] Error generating tokens:', tokenError);
      return res.status(500).json({
        success: false,
        message: 'Error generating authentication tokens',
        error: process.env.NODE_ENV === 'development' ? tokenError.message : undefined
      });
    }

    // Return user data (without password)
    console.log('[REGISTER] Registration successful for user:', user.id);
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        }
      }
    });
  } catch (error) {
    console.error('[REGISTER] Unexpected error:', error);
    console.error('[REGISTER] Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if account is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is not active. Please contact support.'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token
    refreshTokens.add(refreshToken);

    // Return user data (without password)
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        }
      }
    });
  } catch (error) {
    console.error('[LOGIN] Error during login:', error);
    console.error('[LOGIN] Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // Check if refresh token is in store
    if (!refreshTokens.has(refreshToken)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token'
      });
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      // Remove invalid token from store
      refreshTokens.delete(refreshToken);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token'
      });
    }

    // Verify token type
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type'
      });
    }

    // Fetch user to ensure they still exist and are active
    const user = await User.findByPk(decoded.userId, {
      attributes: ['id', 'name', 'email', 'role', 'status']
    });

    if (!user || user.status !== 'active') {
      refreshTokens.delete(refreshToken);
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    // Generate new access token
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const newAccessToken = generateAccessToken(tokenPayload);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: newAccessToken,
        refreshToken // Return same refresh token
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({
      success: false,
      message: 'Error refreshing token',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Remove refresh token from store
      refreshTokens.delete(refreshToken);
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during logout',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Forgot password (stub)
 * POST /api/auth/forgot
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    
    // Don't reveal if user exists or not (security best practice)
    // In production, send email with reset link
    
    // Generate reset token (stub - in production, use crypto.randomBytes)
    const resetToken = `reset_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    console.log(`[FORGOT PASSWORD] Reset token for ${email}: ${resetToken}`);
    console.log(`[FORGOT PASSWORD] In production, send email with reset link containing this token`);

    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
      // In development, return token for testing
      ...(process.env.NODE_ENV === 'development' && {
        resetToken: resetToken
      })
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing forgot password request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Reset password (stub)
 * POST /api/auth/reset
 */
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // In production, verify token from database/email
    // For now, just check if token format is valid (stub)
    if (!token || !token.startsWith('reset_')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Find user by token (in production, store token in database)
    // For stub, we'll need to extract email from token or use a different approach
    // This is a simplified version - in production, store reset tokens in database
    
    console.log(`[RESET PASSWORD] Token received: ${token}`);
    console.log(`[RESET PASSWORD] In production, verify token and update password`);

    // Hash new password
    const passwordHash = await bcrypt.hash(password, 10);

    // In production: Update user password where reset token matches
    // await User.update(
    //   { passwordHash, resetToken: null, resetTokenExpiry: null },
    //   { where: { resetToken: token } }
    // );

    res.json({
      success: true,
      message: 'Password reset successful. Please login with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting password',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: ['id', 'name', 'email', 'role', 'status', 'createdAt', 'updatedAt'],
      include: [
        {
          model: EmployerProfile,
          as: 'employerProfile',
          required: false
        },
        {
          model: CandidateProfile,
          as: 'candidateProfile',
          required: false
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  getMe
};

