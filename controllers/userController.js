const db = require('../models');

const userController = {
  getAllUsers: async (req, res) => {
    try {
      const { page = 1, limit = 10, roleId, isActive } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (roleId) where.roleId = roleId;
      if (isActive !== undefined) where.isActive = isActive === 'true';

      const { count, rows } = await db.User.findAndCountAll({
        where,
        include: [{ model: db.Role, attributes: ['id', 'name'] }],
        limit: parseInt(limit),
        offset,
        order: [['createdAt', 'DESC']],
        attributes: { exclude: ['password'] }
      });

      return res.json({
        success: true,
        data: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getUserById: async (req, res) => {
    try {
      const { id } = req.params;
      const user = await db.User.findByPk(id, {
        include: [{ model: db.Role, attributes: ['id', 'name', 'permissions'] }],
        attributes: { exclude: ['password'] }
      });

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      return res.json({ success: true, data: user });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      const { firstName, lastName, phone, profileImage, isActive } = req.body;

      const user = await db.User.findByPk(id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      await user.update({
        firstName: firstName || user.firstName,
        lastName: lastName || user.lastName,
        phone: phone || user.phone,
        profileImage: profileImage || user.profileImage,
        isActive: isActive !== undefined ? isActive : user.isActive
      });

      return res.json({
        success: true,
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;
      const user = await db.User.findByPk(id);

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      await user.destroy();

      return res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  changePassword: async (req, res) => {
    try {
      const { oldPassword, newPassword } = req.body;
      const user = await db.User.findByPk(req.user.id);

      const isValid = await user.checkPassword(oldPassword);
      if (!isValid) {
        return res.status(401).json({ success: false, message: 'Invalid current password' });
      }

      await user.update({ password: newPassword });

      return res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = userController;