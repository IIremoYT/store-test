import dotenv from 'dotenv';

dotenv.config();

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(required('PORT', 4000)),
  db: {
    host: required('DB_HOST', '127.0.0.1'),
    port: Number(required('DB_PORT', 3306)),
    user: required('DB_USER', 'root'),
    password: required('DB_PASSWORD', ''),
    name: required('DB_NAME', 'loadgame')
  },
  bcryptSaltRounds: Number(required('BCRYPT_SALT_ROUNDS', 12))
};
