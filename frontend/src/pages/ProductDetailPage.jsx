import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShoppingCart } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => setError('Produit introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setError('');
      await addItem(product.id, quantity);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible d'ajouter au panier");
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '3rem 1.25rem' }}>Chargement...</div>;
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '3rem 1.25rem' }}>
        <div className="alert alert-error">{error || 'Produit introuvable'}</div>
        <Link to="/" className="btn btn-outline">
          <ArrowLeft size={16} /> Retour au catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={15} /> Retour au catalogue
      </Link>

      {error && <div className="alert alert-error">{error}</div>}

      <div
        className="card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          overflow: 'hidden',
        }}
      >
        <div style={{ background: 'var(--surface-muted)', minHeight: 360 }}>
          <img
            src={product.imageUrl || 'https://placehold.co/800x600?text=Produit'}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
        <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span className="product-cat">{product.categoryName}</span>
          <h1 style={{ fontSize: '1.85rem' }}>{product.name}</h1>
          <div className="price" style={{ fontSize: '1.65rem' }}>
            {formatPrice(product.price)}
          </div>
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>{product.description}</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', fontWeight: 600 }}>
            <CheckCircle2 size={17} color={product.stockQuantity > 0 ? 'var(--success)' : 'var(--danger)'} />
            <span>
              {product.stockQuantity > 0
                ? `En stock (${product.stockQuantity} unités disponibles)`
                : 'Actuellement en rupture de stock'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.5rem' }}>
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stockQuantity)}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="input"
              style={{ width: 90 }}
            />
            <button
              type="button"
              className="btn btn-accent"
              style={{ flex: 1 }}
              disabled={product.stockQuantity <= 0}
              onClick={handleAdd}
            >
              <ShoppingCart size={17} /> Ajouter au panier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
