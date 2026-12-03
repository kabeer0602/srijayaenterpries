const AuthService = require('./auth.service');
const { successResponse } = require('../../utils/apiResponse');
const { catchAsync } = require('../../middleware/error.middleware');

const AuthController = {
  register: catchAsync(async (req, res) => {
    const { name, email, password, role } = req.body;
    const result = await AuthService.register({ name, email, password, role });
    return successResponse(res, result, 'User registered successfully', 201);
  }),

  login: catchAsync(async (req, res) => {
    const { email, password } = req.body;
    const result = await AuthService.login({ email, password });
    return successResponse(res, result, 'Logged in successfully', 200);
  }),

  googleLogin: catchAsync(async (req, res) => {
    const { credential, idToken, googleId, email, name, avatarUrl } = req.body;
    const result = await AuthService.googleLogin({
      credential,
      idToken,
      googleId,
      email,
      name,
      avatarUrl,
    });
    const statusCode = result.isNewUser ? 201 : 200;
    const message = result.isNewUser
      ? 'Google registration successful'
      : 'Google login successful';
    return successResponse(res, result, message, statusCode);
  }),

  getMe: catchAsync(async (req, res) => {
    const user = await AuthService.getMe(req.user.id);
    return successResponse(res, { user }, 'Profile retrieved successfully', 200);
  }),
};

module.exports = AuthController;
