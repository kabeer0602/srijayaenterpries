const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const AuthModel = require('./auth.model');
const { signToken } = require('../../utils/token');
const { AppError } = require('../../middleware/error.middleware');
const logger = require('../../utils/logger');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || '');

const AuthService = {
  /**
   * Register customer (Only Name, Email, Password required - No Phone required)
   */
  async register({ name, email, password, role = 'customer' }) {
    // 1. Check if user already exists
    const existingUser = await AuthModel.findByEmail(email);
    if (existingUser) {
      throw new AppError('An account with this email already exists.', 409);
    }

    // 2. Hash password with bcrypt 12 rounds
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // 3. Persist user
    const userId = await AuthModel.createUser({
      name,
      email,
      passwordHash,
      role: role === 'admin' ? 'customer' : role, // Prevent self-elevating to admin via public register
    });

    const user = await AuthModel.findById(userId);

    // 4. Generate token
    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        google_id: user.google_id,
        avatar_url: user.avatar_url,
        role: user.role,
        created_at: user.created_at,
      },
      token,
    };
  },

  async login({ email, password }) {
    // 1. Fetch user by email
    const user = await AuthModel.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (!user.password_hash) {
      throw new AppError('This account was created via Google Login. Please sign in with Google.', 400);
    }

    // 2. Compare password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    // 3. Issue token
    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        google_id: user.google_id,
        avatar_url: user.avatar_url,
        role: user.role,
        created_at: user.created_at,
      },
      token,
    };
  },

  /**
   * Google OAuth Sign-In / Sign-Up
   * Supports Google ID token (credential) or direct payload verification
   */
  async googleLogin({ credential, idToken, googleId, email, name, avatarUrl }) {
    let gEmail = email;
    let gName = name;
    let gGoogleId = googleId;
    let gAvatarUrl = avatarUrl;

    const tokenToVerify = credential || idToken;

    if (tokenToVerify) {
      try {
        // Try verification via google-auth-library
        if (process.env.GOOGLE_CLIENT_ID && !process.env.GOOGLE_CLIENT_ID.includes('your_google_client_id')) {
          const ticket = await googleClient.verifyIdToken({
            idToken: tokenToVerify,
            audience: process.env.GOOGLE_CLIENT_ID,
          });
          const payload = ticket.getPayload();
          gEmail = payload.email;
          gName = payload.name;
          gGoogleId = payload.sub;
          gAvatarUrl = payload.picture;
        } else {
          // Token verification via Google Tokeninfo API
          const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${tokenToVerify}`);
          if (!response.ok) {
            throw new Error('Google token validation failed.');
          }
          const payload = await response.json();
          gEmail = payload.email;
          gName = payload.name;
          gGoogleId = payload.sub;
          gAvatarUrl = payload.picture;
        }
      } catch (err) {
        logger.warn('Google token verification error:', err.message);
        throw new AppError(`Invalid Google authentication token: ${err.message}`, 401);
      }
    }

    if (!gEmail) {
      throw new AppError('Could not retrieve email from Google credentials.', 400);
    }

    // Check if user already exists by email or google_id
    let user = (gGoogleId ? await AuthModel.findByGoogleId(gGoogleId) : null) || (await AuthModel.findByEmail(gEmail));
    let isNewUser = false;

    if (!user) {
      // Create new user account via Google
      const userId = await AuthModel.createUser({
        name: gName || gEmail.split('@')[0],
        email: gEmail,
        passwordHash: null,
        googleId: gGoogleId || null,
        avatarUrl: gAvatarUrl || null,
        role: 'customer',
      });
      user = await AuthModel.findById(userId);
      isNewUser = true;
      logger.success(`Created new user via Google Sign-In: ${user.email}`);
    } else {
      // Link Google ID if missing
      if (!user.google_id && gGoogleId) {
        user = await AuthModel.updateGoogleInfo(user.id, gGoogleId, gAvatarUrl);
      }
      logger.info(`Existing user logged in via Google: ${user.email}`);
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        google_id: user.google_id,
        avatar_url: user.avatar_url,
        role: user.role,
        created_at: user.created_at,
      },
      token,
      isNewUser,
    };
  },

  async getMe(userId) {
    const user = await AuthModel.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      google_id: user.google_id,
      avatar_url: user.avatar_url,
      role: user.role,
      created_at: user.created_at,
    };
  },
};

module.exports = AuthService;
