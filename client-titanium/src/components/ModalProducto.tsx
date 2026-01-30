
type Producto = {
  nombre: string;
  categoria: string;
  precio: number;
  descripcion?: string;
  caracteristicas?: string[];
  especificaciones?: {
    peso?: string;
    sabores?: string;
    servings?: number;
  };
};

type Props = {
  producto: Producto;
  onClose: () => void;
};

export default function ModalProducto({ producto, onClose }: Props) {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>✕</button>

        <h2 className="categoria">{producto.categoria}</h2>
        <h1>{producto.nombre}</h1>
        <p className="precio">${producto.precio.toFixed(2)} MXN</p>
        <p className="descripcion">{producto.descripcion}</p>

        {producto.caracteristicas && producto.caracteristicas.length > 0 && (
          <>
            <h3>Características Principales</h3>
            <ul>
              {producto.caracteristicas.map((caract, i) => (
                <li key={i}>✅ {caract}</li>
              ))}
            </ul>
          </>
        )}

        {producto.especificaciones && (
          <>
            <h3>Especificaciones</h3>
            <div className="especificaciones">
              <p><strong>Peso:</strong> {producto.especificaciones.peso}</p>
              <p><strong>Sabores:</strong> {producto.especificaciones.sabores}</p>
              <p><strong>Servings:</strong> {producto.especificaciones.servings}</p>
            </div>
          </>
        )}

        <button className="btn-carrito">Agregar al carrito</button>
      </div>
    </div>
  );
}
