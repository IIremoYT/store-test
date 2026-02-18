import { db } from '../../config/db.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';

function sanitizeUser(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    isActive: Boolean(user.is_active),
    createdAt: user.created_at
  };
}

export async function registerUser(payload) {
  const { fullName, phone, email = null, password } = payload;

  const [existingRows] = await db.execute(
    'SELECT id FROM users WHERE phone = ? LIMIT 1',
    [phone]
  );

  if (existingRows.length > 0) {
    const error = new Error('Phone number is already registered');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await hashPassword(password);

  const [result] = await db.execute(
    `INSERT INTO users (full_name, phone, email, password_hash, role)
     VALUES (?, ?, ?, ?, 'customer')`,
    [fullName, phone, email, passwordHash]
  );

  const [userRows] = await db.execute(
    'SELECT id, full_name, phone, email, role, is_active, created_at FROM users WHERE id = ?',
    [result.insertId]
  );

  return sanitizeUser(userRows[0]);
}

export async function loginUser(payload) {
  const { phone, password } = payload;

  const [rows] = await db.execute(
    `SELECT id, full_name, phone, email, role, is_active, password_hash, created_at
     FROM users
     WHERE phone = ?
     LIMIT 1`,
    [phone]
  );

  if (rows.length === 0) {
    const error = new Error('Invalid phone or password');
    error.statusCode = 401;
    throw error;
  }

  const user = rows[0];
  const matches = await verifyPassword(password, user.password_hash);

  if (!matches) {
    const error = new Error('Invalid phone or password');
    error.statusCode = 401;
    throw error;
  }

  if (!user.is_active) {
    const error = new Error('Account is inactive');
    error.statusCode = 403;
    throw error;
  }

  return {
    user: sanitizeUser(user),
    message: 'Login successful'
  };
}
