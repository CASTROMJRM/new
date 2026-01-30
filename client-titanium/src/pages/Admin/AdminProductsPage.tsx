/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState, useCallback } from "react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService";
import { toast, Toaster } from "react-hot-toast";
import { 
  Pencil, 
  Trash2, 
  Plus, 
  Search, 
  Filter, 
  Star, 
  Eye, 
  EyeOff,
  Check,
  X,
  Package,
  Tag,
  DollarSign,
  BarChart3
} from "lucide-react";
import "../../styles/AdminProductsPage.css";

interface Product {
  id?: string;
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number;
  imagenUrl: string;
  stock: number;
  destacado: boolean;
  activo: boolean;
  caracteristicas: string[];
  especificaciones: {
    peso: string;
    sabores: string;
    servings: number;
  };
}

const emptyForm: Product = {
  nombre: "",
  categoria: "",
  descripcion: "",
  precio: 0,
  imagenUrl: "",
  stock: 0,
  destacado: false,
  activo: true,
  caracteristicas: [],
  especificaciones: {
    peso: "",
    sabores: "",
    servings: 0,
  },
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<Product>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch (error) {
      toast.error("Error al cargar productos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (name.startsWith("especificaciones.")) {
      const key = name.split(".")[1];
      setForm({
        ...form,
        especificaciones: {
          ...form.especificaciones,
          [key]: key === "servings" ? Number(value) : value,
        },
      });
      return;
    }

    setForm({
      ...form,
      [name]:
        type === "checkbox"
          ? checked
          : name === "precio" || name === "stock"
          ? Number(value)
          : value,
    });
  };

  const handleCaracteristicas = (value: string) => {
    setForm({
      ...form,
      caracteristicas: value.split(",").map((c) => c.trim()),
    });
  };

  const handleSubmit = async () => {
    if (!form.nombre.trim() || !form.categoria.trim()) {
      toast.error("Nombre y categoría son requeridos");
      return;
    }

    try {
      if (editingId) {
        await updateProduct(editingId, form);
        toast.success("Producto actualizado");
      } else {
        await createProduct(form);
        toast.success("Producto creado");
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      loadProducts();
    } catch (error) {
      toast.error("Error al guardar producto");
    }
  };

  const handleEdit = (product: Product) => {
    setForm(product);
    setEditingId(product.id!);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
      toast.success("Producto eliminado");
      loadProducts();
    } catch (error) {
      toast.error("Error al eliminar producto");
    } finally {
      setDeleteConfirm(null);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const categories = Array.from(new Set(products.map(p => p.categoria)));

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.descripcion.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || product.categoria === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    total: products.length,
    active: products.filter(p => p.activo).length,
    featured: products.filter(p => p.destacado).length,
    lowStock: products.filter(p => p.stock < 10).length,
  };

  const getStockClass = (stock: number) => {
    if (stock > 10) return 'stock-high';
    if (stock > 0) return 'stock-medium';
    return 'stock-low';
  };

  const getStockTextClass = (stock: number) => {
    if (stock > 10) return 'stock-text-high';
    if (stock > 0) return 'stock-text-medium';
    return 'stock-text-low';
  };

  return (
    <div className="admin-products-container">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="admin-header">
        <div className="admin-title-container">
          <div>
            <h1 className="admin-title">Gestión de Productos</h1>
            <p className="admin-subtitle">Administra tu catálogo de productos</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="admin-primary-btn"
          >
            <Plus size={20} />
            {showForm ? "Cancelar" : "Nuevo Producto"}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-content">
              <div className="stat-icon-container stat-icon-blue">
                <Package className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="stat-label">Total</p>
                <p className="stat-value">{stats.total}</p>
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div className="stat-icon-container stat-icon-green">
                <Check className="text-green-600" size={20} />
              </div>
              <div>
                <p className="stat-label">Activos</p>
                <p className="stat-value">{stats.active}</p>
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div className="stat-icon-container stat-icon-yellow">
                <Star className="text-yellow-600" size={20} />
              </div>
              <div>
                <p className="stat-label">Destacados</p>
                <p className="stat-value">{stats.featured}</p>
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-content">
              <div className="stat-icon-container stat-icon-red">
                <BarChart3 className="text-red-600" size={20} />
              </div>
              <div>
                <p className="stat-label">Stock Bajo</p>
                <p className="stat-value">{stats.lowStock}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      {showForm && (
        <div className="admin-form-container fade-in">
          <div className="admin-form">
            <div className="form-header">
              <h2 className="form-title">
                <Pencil size={20} />
                {editingId ? "Editando Producto" : "Crear Nuevo Producto"}
              </h2>
            </div>

            <div className="form-body">
              <div className="form-grid">
                {/* Basic Info */}
                <div className="space-y-4">
                  <div className="form-group">
                    <label className="form-label form-label-required">
                      Nombre del Producto
                    </label>
                    <input
                      name="nombre"
                      placeholder="Ej: Torta de Chocolate Premium"
                      value={form.nombre}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label form-label-required">
                      Categoría
                    </label>
                    <input
                      name="categoria"
                      placeholder="Ej: Postres, Pasteles, etc."
                      value={form.categoria}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Descripción
                    </label>
                    <textarea
                      name="descripcion"
                      placeholder="Describe el producto..."
                      value={form.descripcion}
                      onChange={handleChange}
                      rows={3}
                      className="form-textarea"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Características (separadas por coma)
                    </label>
                    <input
                      placeholder="Ej: Sin azúcar, Vegano, Gluten Free"
                      onChange={(e) => handleCaracteristicas(e.target.value)}
                      value={form.caracteristicas.join(", ")}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Pricing & Details */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label form-label-required">
                        <DollarSign size={16} className="inline mr-1" />
                        Precio
                      </label>
                      <input
                        name="precio"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={form.precio}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label form-label-required">
                        Stock
                      </label>
                      <input
                        name="stock"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={form.stock}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      URL de la Imagen
                    </label>
                    <input
                      name="imagenUrl"
                      placeholder="https://ejemplo.com/imagen.jpg"
                      value={form.imagenUrl}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  {/* Specifications */}
                  <div className="specs-grid">
                    <div className="form-group">
                      <label className="form-label">
                        Peso
                      </label>
                      <input
                        name="especificaciones.peso"
                        placeholder="1kg, 500g"
                        value={form.especificaciones.peso}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        Sabores
                      </label>
                      <input
                        name="especificaciones.sabores"
                        placeholder="Chocolate, Vainilla"
                        value={form.especificaciones.sabores}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        Porciones
                      </label>
                      <input
                        name="especificaciones.servings"
                        type="number"
                        min="0"
                        placeholder="8"
                        value={form.especificaciones.servings}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="toggles-container">
                    <div className="toggle-group">
                      <div className="toggle-switch">
                        <input
                          type="checkbox"
                          name="destacado"
                          id="destacado-toggle"
                          checked={form.destacado}
                          onChange={handleChange}
                          className="toggle-checkbox"
                        />
                        <div className="toggle-track">
                          <div className="toggle-thumb"></div>
                        </div>
                      </div>
                      <label htmlFor="destacado-toggle" className="toggle-label">
                        <Star size={16} />
                        Destacado
                      </label>
                    </div>

                    <div className="toggle-group">
                      <div className="toggle-switch">
                        <input
                          type="checkbox"
                          name="activo"
                          id="activo-toggle"
                          checked={form.activo}
                          onChange={handleChange}
                          className="toggle-checkbox"
                        />
                        <div className="toggle-track">
                          <div className="toggle-thumb"></div>
                        </div>
                      </div>
                      <label htmlFor="activo-toggle" className="toggle-label">
                        {form.activo ? <Eye size={16} /> : <EyeOff size={16} />}
                        Activo
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="form-actions">
                <button
                  onClick={handleSubmit}
                  className="submit-btn"
                >
                  {editingId ? "Actualizar Producto" : "Crear Producto"}
                </button>
                <button
                  onClick={resetForm}
                  className="cancel-btn"
                >
                  Cancelar
                </button>
                {editingId && (
                  <button
                    onClick={() => {
                      resetForm();
                      toast.success("Edición cancelada");
                    }}
                    className="discard-btn"
                  >
                    Descartar Cambios
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="search-filter-container">
        <div className="search-filter-grid">
          <div className="search-container">
            <div className="relative">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
          <div className="filter-container">
            <div className="filter-select-container">
              <Filter className="filter-icon" size={20} />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="filter-select"
              >
                <option value="all">Todas las categorías</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="products-table-container">
        <div className="products-table">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Producto</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Categoría</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Precio</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Stock</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Estado</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="loading-cell">
                    Cargando productos...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    No se encontraron productos
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="table-body">
                    <td className="py-4 px-6">
                      <div className="product-cell">
                        {product.imagenUrl ? (
                          <img
                            src={product.imagenUrl}
                            alt={product.nombre}
                            className="product-image"
                          />
                        ) : (
                          <div className="product-image-placeholder">
                            <Package className="text-purple-600" size={20} />
                          </div>
                        )}
                        <div>
                          <div className="product-name">{product.nombre}</div>
                          {product.destacado && (
                            <span className="featured-badge">
                              <Star size={10} />
                              Destacado
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="category-cell">
                        <Tag size={14} />
                        {product.categoria}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="price-cell">${product.precio.toFixed(2)}</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="stock-cell">
                        <div className={`stock-indicator ${getStockClass(product.stock)}`} />
                        <span className={`font-medium ${getStockTextClass(product.stock)}`}>
                          {product.stock} unidades
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`status-badge ${product.activo ? 'status-active' : 'status-inactive'}`}>
                        {product.activo ? <Check size={14} /> : <X size={14} />}
                        {product.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="actions-container">
                        <button
                          onClick={() => handleEdit(product)}
                          className="action-btn edit-btn"
                          title="Editar"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(product.id!)}
                          className="action-btn delete-btn"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-icon">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="modal-title">Eliminar Producto</h3>
                <p className="modal-description">Esta acción no se puede deshacer</p>
              </div>
            </div>
            
            <div className="modal-actions">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="modal-cancel-btn"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="modal-delete-btn"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}