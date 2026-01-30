import { useEffect, useState } from "react";
import { getProducts, deleteProduct } from "../services/productService";
import "../styles/cataloge.css";
import { Link, useNavigate } from "react-router-dom";
import { 
  ShoppingCart, 
  Eye, 
  X, 
  Check, 
  Star,
  ChevronRight,
  Home
} from "lucide-react";

interface Product {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  imagenUrl: string;
  descripcion: string;
  stock: number;
  destacado?: boolean;
  activo?: boolean;
  caracteristicas: string[];
  especificaciones: {
    peso: string;
    sabores: string;
    servings: number;
  };
}

const categories = [
  "TODOS",
  "PRE-ENTRENO",
  "INTRA-ENTRENO",
  "GANANCIA MÚSCULAR",
  "PROTEÍNA",
  "CREATINA",
  "CONTROL DE PESO",
  "SALUD • BIENESTAR",
  "ROPA",
];

const sortOptions = [
  "RECOMENDADO",
  "PRECIO: MENOR A MAYOR",
  "PRECIO: MAYOR A MENOR",
  "MÁS POPULARES",
  "MÁS NUEVOS",
];

export default function CatalogoPage() {
  const [, setScrolled] = useState(false);
  const [currentPage] = useState("Productos");
  const [selectedCategory, setSelectedCategory] = useState("TODOS");
  const [sortBy, setSortBy] = useState("RECOMENDADO");
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();

  // Scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Obtener productos
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res.data.filter((p: Product) => p.activo !== false));
    } catch (err) {
      console.error("Error al cargar productos:", err);
    }
  };

  // Filtros y ordenamiento
  useEffect(() => {
    let filtered = [...products];

    if (selectedCategory !== "TODOS") {
      filtered = filtered.filter(
        (product) => product.categoria === selectedCategory
      );
    }

    switch (sortBy) {
      case "PRECIO: MENOR A MAYOR":
        filtered.sort((a, b) => a.precio - b.precio);
        break;
      case "PRECIO: MAYOR A MENOR":
        filtered.sort((a, b) => b.precio - a.precio);
        break;
      case "MÁS POPULARES":
        filtered.sort((a, b) =>
          b.destacado === a.destacado ? 0 : b.destacado ? 1 : -1
        );
        break;
      case "MÁS NUEVOS":
        filtered.reverse();
        break;
    }

    setFilteredProducts(filtered);
  }, [products, selectedCategory, sortBy]);

  // Eliminar producto
  const handleDelete = async (id: string) => {
    const confirm = window.confirm("¿Estás seguro de eliminar este producto?");
    if (!confirm) return;

    try {
      await deleteProduct(id);
      await fetchProducts(); // refrescar lista
    } catch (err) {
      console.error("Error al eliminar producto:", err);
    }
  };

  // Abrir modal de detalles
  const openProductDetail = (product: Product) => {
    setSelectedProduct(product);
    setQuantity(1);
    setShowModal(true);
    document.body.style.overflow = 'hidden'; // Bloquear scroll
  };

  // Cerrar modal
  const closeProductDetail = () => {
    setShowModal(false);
    setSelectedProduct(null);
    document.body.style.overflow = 'auto'; // Restaurar scroll
  };

  // Añadir al carrito
  const handleAddToCart = () => {
    if (!selectedProduct) return;
    
    // Aquí implementarías la lógica para añadir al carrito
    console.log(`Añadiendo ${quantity} unidad(es) de ${selectedProduct.nombre} al carrito`);
    
    // Mostrar notificación de éxito
    alert(`${selectedProduct.nombre} añadido al carrito (${quantity} unidad${quantity > 1 ? 'es' : ''})`);
    
    closeProductDetail();
  };

  // Incrementar cantidad
  const incrementQuantity = () => {
    if (selectedProduct && quantity < selectedProduct.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  // Decrementar cantidad
  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  return (
    <div className="page-container">
      {/* Breadcrumbs */}
      <nav className="breadcrumbs">
        <ol className="breadcrumb-list">
          <li className="breadcrumb-item">
            <Link to="/" className="breadcrumb-link">
              <Home size={16} />
              INICIO
            </Link>
          </li>
          <li className="breadcrumb-separator">
            <ChevronRight size={16} />
          </li>
          <li className="breadcrumb-item">
            <span className="breadcrumb-current">{currentPage}</span>
          </li>
        </ol>
      </nav>

      {/* Hero */}
      <section className="catalog-hero">
        <div className="catalog-hero-content">
          <h1 className="catalog-title brush-text">TIENDA TITANIUM</h1>
          <p className="catalog-subtitle">
            Descubre nuestra selección premium de suplementos deportivos y ropa
            de entrenamiento diseñada para maximizar tu rendimiento y estilo.
          </p>
        </div>
      </section>

      {/* Filtros */}
      <section className="catalog-filters">
        <div className="filters-container">
          <div className="category-filters">
            <div className="filter-label">FILTRAR POR —</div>
            <div className="category-buttons">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`category-btn ${
                    selectedCategory === category ? "category-btn-active" : ""
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="sort-filters">
            <div className="filter-label">ORDENAR POR</div>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {sortOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Productos */}
      <section className="products-grid-section">
        <div className="products-container">
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-image-container">
                  <img
                    src={product.imagenUrl}
                    alt={product.nombre}
                    className="product-image"
                  />
                  {product.destacado && (
                    <div className="product-badge">
                      <Star size={12} />
                      POPULAR
                    </div>
                  )}
                </div>
                <div className="product-info">
                  <div className="product-category-tag">{product.categoria}</div>
                  <h3 className="product-name">{product.nombre}</h3>
                  <div className="product-price">${product.precio}.00 MXN</div>

                  <div className="product-actions">
                    <button className="add-to-cart-btn" onClick={() => openProductDetail(product)}>
                      <ShoppingCart size={18} />
                      AGREGAR AL CARRITO
                    </button>

                    <button
                      className="details-btn"
                      onClick={() => openProductDetail(product)}
                    >
                      <Eye size={18} />
                      VER DETALLES
                    </button>

                    <div className="admin-actions">
                      <button
                        className="edit-btn"
                        onClick={() => navigate(`/admin/editar-producto/${product.id}`)}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredProducts.length === 0 && (
              <div className="no-products">
                No se encontraron productos con los filtros seleccionados.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Modal de Detalles del Producto */}
      {showModal && selectedProduct && (
        <div className="product-modal-overlay">
          <div className="product-modal">
            <button className="modal-close-btn" onClick={closeProductDetail}>
              <X size={24} />
            </button>

            <div className="modal-content">
              {/* Imagen del producto */}
              <div className="modal-image-section">
                <img
                  src={selectedProduct.imagenUrl}
                  alt={selectedProduct.nombre}
                  className="modal-product-image"
                />
              </div>

              {/* Información del producto */}
              <div className="modal-info-section">
                <div className="modal-category">{selectedProduct.categoria}</div>
                <h1 className="modal-product-name">{selectedProduct.nombre}</h1>
                <div className="modal-price">${selectedProduct.precio}.00 MXN</div>

                <p className="modal-description">{selectedProduct.descripcion}</p>

                {/* Características */}
                <div className="modal-features">
                  <h3>CARACTERÍSTICAS PRINCIPALES</h3>
                  <ul className="features-list">
                    {selectedProduct.caracteristicas.map((caracteristica, index) => (
                      <li key={index} className="feature-item">
                        <Check size={16} className="feature-check" />
                        <span>{caracteristica}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Especificaciones */}
                <div className="modal-specifications">
                  <h3>ESPECIFICACIONES</h3>
                  <div className="specs-grid">
                    <div className="spec-item">
                      <div className="spec-label">Peso:</div>
                      <div className="spec-value">{selectedProduct.especificaciones.peso}</div>
                    </div>
                    <div className="spec-item">
                      <div className="spec-label">Sabores:</div>
                      <div className="spec-value">{selectedProduct.especificaciones.sabores}</div>
                    </div>
                    <div className="spec-item">
                      <div className="spec-label">Porciones:</div>
                      <div className="spec-value">{selectedProduct.especificaciones.servings}</div>
                    </div>
                    <div className="spec-item">
                      <div className="spec-label">Stock:</div>
                      <div className={`spec-value ${selectedProduct.stock > 10 ? 'stock-high' : selectedProduct.stock > 0 ? 'stock-medium' : 'stock-low'}`}>
                        {selectedProduct.stock} disponible{selectedProduct.stock !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controles de cantidad y añadir al carrito */}
                <div className="modal-actions">
                  <div className="quantity-selector">
                    <button 
                      className="quantity-btn" 
                      onClick={decrementQuantity}
                      disabled={quantity <= 1}
                    >
                      −
                    </button>
                    <span className="quantity-value">{quantity}</span>
                    <button 
                      className="quantity-btn" 
                      onClick={incrementQuantity}
                      disabled={quantity >= selectedProduct.stock}
                    >
                      +
                    </button>
                  </div>

                  <button 
                    className="modal-add-to-cart-btn"
                    onClick={handleAddToCart}
                    disabled={selectedProduct.stock === 0}
                  >
                    <ShoppingCart size={20} />
                    {selectedProduct.stock === 0 ? 'AGOTADO' : 'AGREGAR AL CARRITO'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}