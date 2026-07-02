'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const SALT_ROUNDS = 10;

/**
 * POST /api/v1/auth/login
 * Public — find admin by email, verify password, sign and return JWT.
 *
 * Body: { email, password }
 * 200: { token, admin: { id, name, email, profileImage } }
 * 401: { message: "..." } on invalid credentials
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find admin by email (model stores email as lowercase)
    const admin = await Admin.findOne({ email: email?.toLowerCase()?.trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare submitted password against stored hash
    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Sign JWT with admin id + email; expires in JWT_EXPIRES_IN (default 24h)
    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.status(200).json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        profileImage: admin.profileImage,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/auth/me
 * Protected (verifyToken) — return the current admin's profile.
 *
 * 200: { id, name, email, profileImage, createdAt, updatedAt }
 * 404: admin document no longer exists
 */
const getMe = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-passwordHash');
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    return res.status(200).json({
      id: admin._id,
      name: admin.name,
      email: admin.email,
      profileImage: admin.profileImage,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/auth/me
 * Protected (verifyToken) — update name, email, and/or profileImage.
 *
 * Body: { name?, email?, profileImage? }
 * 200: { id, name, email, profileImage, createdAt, updatedAt }
 */
const updateMe = async (req, res, next) => {
  try {
    const { name, email, profileImage } = req.body;

    // Build only the fields that were provided
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (email !== undefined) updates.email = email.toLowerCase().trim();
    if (profileImage !== undefined) updates.profileImage = profileImage;

    const admin = await Admin.findByIdAndUpdate(
      req.admin.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    ).select('-passwordHash');

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    return res.status(200).json({
      id: admin._id,
      name: admin.name,
      email: admin.email,
      profileImage: admin.profileImage,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/auth/change-password
 * Protected (verifyToken) — verify current password then update to new password.
 *
 * Body: { currentPassword, newPassword }
 * 200: { message: "Password updated successfully" }
 * 400: { message: "Current password is incorrect" }
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    // Verify the current password before allowing the change
    const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Hash the new password and persist
    admin.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await admin.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { login, getMe, updateMe, changePassword };
