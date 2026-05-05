module.exports = (sequelize, DataTypes) => {
  const Inventory = sequelize.define(
    'Inventory',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      itemName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      itemCode: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      category: {
        type: DataTypes.ENUM('Medicine', 'Equipment', 'Supplies', 'Other'),
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      minThreshold: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 10,
      },
      maxThreshold: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 100,
      },
      unit: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      purchasePrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      sellingPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      supplier: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      expiryDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      location: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('InStock', 'LowStock', 'OutOfStock', 'Expired'),
        defaultValue: 'InStock',
      },
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
        onUpdate: sequelize.literal('CURRENT_TIMESTAMP'),
      },
    },
    {
      tableName: 'inventory',
      timestamps: true,
    }
  );

  return Inventory;
};