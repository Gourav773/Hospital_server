const jwt = require('jsonwebtoken');
const db = require('../models');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, roleId: user.roleId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;

    // Check if user already exists
    let user = await db.User.findOne({ where: { email } });
    if (user) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists' 
      });
    }

    // Get default patient role
    const role = await db.Role.findOne({ where: { name: 'Patient' } });
    if (!role) {
      return res.status(500).json({ 
        success: false, 
        message: 'Default role not found' 
      });
    }

    // Create user
    user = await db.User.create({
      firstName,
      lastName,
      email,
      password,
      phone,
      roleId: role.id
    });

    // Create patient record
    const patientNumber = `PAT-${Date.now()}`;
    await db.Patient.create({
      userId: user.id,
      patientNumber,
      dateOfBirth: new Date(),
      gender: 'Other'
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: role.name
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Registration failed',
      error: error.message 
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await db.User.findOne({
      where: { email },
      include: [{
        model: db.Role,
        attributes: ['id', 'name', 'permissions']
      }]
    });

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    if (!user.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'User account is inactive' 
      });
    }

    const isPasswordValid = await user.checkPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    const token = generateToken(user);

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.Role.name,
        permissions: user.Role.permissions
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Login failed',
      error: error.message 
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await db.User.findByPk(req.user.id, {
      include: [{
        model: db.Role,
        attributes: ['id', 'name', 'permissions']
      }]
    });

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    return res.json({
      success: true,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        role: user.Role.name,
        permissions: user.Role.permissions
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching user',
      error: error.message 
    });
  }
};

const logout = (req, res) => {
  return res.json({
    success: true,
    message: 'Logged out successfully'
  });
};

module.exports = {
  register,
  login,
  getProfile,
  logout
};