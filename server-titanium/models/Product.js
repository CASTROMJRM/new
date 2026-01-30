import { DataTypes } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  categoria: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  precio: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  imagenUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  caracteristicas: {
    // Guardamos como string (JSON) porque SQL Server no tiene tipo JSON
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('caracteristicas');
      return raw ? JSON.parse(raw) : null;
    },
    set(value) {
      this.setDataValue('caracteristicas', JSON.stringify(value));
    },
  },
  especificaciones: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('especificaciones');
      return raw ? JSON.parse(raw) : null;
    },
    set(value) {
      this.setDataValue('especificaciones', JSON.stringify(value));
    },
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  destacado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});
