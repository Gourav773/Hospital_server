const jwt = require('jsonwebtoken');
const db = require('../models');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await db.User.findByPk(decoded.id, {
      include: [{
        model: db.Role,
        attributes: ['id', 'name', 'permissions']
      }]
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found or inactive' 
      });
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid token'
    });
  }
};

const roleMiddleware = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (!allowedRoles.includes(req.user.Role.name)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Access forbidden' 
        });
      }
      next();
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: 'Error checking permissions' 
      });
    }
  };
};

const permissionMiddleware = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const permissions = req.user.Role.permissions || [];
      if (!permissions.includes(requiredPermission)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Permission denied' 
        });
      }
      next();
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: 'Error checking permissions' 
      });
    }
  };
};

// Backward compatibility exports
const authenticateToken = authMiddleware;
const authorizeRoles = roleMiddleware;

module.exports = {
  authMiddleware,
  authenticateToken,
  roleMiddleware,
  authorizeRoles,
  permissionMiddleware
};