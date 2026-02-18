import { loginUser, registerUser } from './auth.service.js';

function validateRegister(body) {
  const { fullName, phone, password, email } = body;

  if (!fullName || !phone || !password) {
    const error = new Error('fullName, phone and password are required');
    error.statusCode = 400;
    throw error;
  }

  if (String(password).length < 8) {
    const error = new Error('Password must be at least 8 characters');
    error.statusCode = 400;
    throw error;
  }

  return {
    fullName: String(fullName).trim(),
    phone: String(phone).trim(),
    email: email ? String(email).trim() : null,
    password: String(password)
  };
}

function validateLogin(body) {
  const { phone, password } = body;

  if (!phone || !password) {
    const error = new Error('phone and password are required');
    error.statusCode = 400;
    throw error;
  }

  return {
    phone: String(phone).trim(),
    password: String(password)
  };
}

export async function register(req, res, next) {
  try {
    const payload = validateRegister(req.body);
    const user = await registerUser(payload);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const payload = validateLogin(req.body);
    const result = await loginUser(payload);

    res.status(200).json({
      success: true,
      message: result.message,
      data: { user: result.user }
    });
  } catch (error) {
    next(error);
  }
}
