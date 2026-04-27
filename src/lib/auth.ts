import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { connectToDatabase } from './db';
import { UserModel } from './models/user';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'test@email.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-in-production';

export const ADMIN_COOKIE_NAME = 'cc_admin_session';

export type AdminSessionPayload = {
  email: string;
  role: 'admin';
};

export async function isValidAdminCredentials(email: string, password: string) {
  // Debug log (remove in production)
  console.log('Login attempt for:', email);

  try {
    await connectToDatabase();
    const user = await UserModel.findOne({ email: email.toLowerCase() });
    
    if (user) {
      console.log('Found user in DB, checking password...');
      return bcrypt.compare(password, user.password);
    }
  } catch (error) {
    console.error('DATABASE ERROR:', error.message);
    console.log('Falling back to environment credentials...');
  }

  // Explicit fallback check
  const envEmail = process.env.ADMIN_EMAIL || 'test@email.com';
  const envPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  if (email.toLowerCase() === envEmail.toLowerCase() && password === envPassword) {
    console.log('Login successful via ENV fallback!');
    return true;
  }

  console.log('Login failed: Credentials do not match DB or ENV.');
  return false;
}

export function createAdminToken(payload: AdminSessionPayload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '12h',
  });
}

export function verifyAdminToken(token: string): AdminSessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AdminSessionPayload;
  } catch {
    return null;
  }
}

export async function getServerAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifyAdminToken(token);
}
