import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Sparkles } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

export default function CatalogPage() {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('createdAt:desc');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const [sortBy, sortDir] = sort.split(':');
    setLoading(true);
    api
      .get('/products', {
        params: {
          categoryId: selectedCategory || undefined,
          search: search.trim() || undefined,
          sortBy,
          sortDir,
          size: 24,
        },
      })
      .then((res) => setProducts(res.data.content || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, search, sort]);

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setFeedback('');
      await addItem(productId, 1);
    } catch (err) {
      setFeedback(err.response?.data?.message || "Erreur lors de l'ajout au panier");
    }
  };

  return (
    <div className="container">
      <section className="hero">
        <div>
          <span className="hero-eyebrow">
            <Sparkles size={14} /> Collection Tech &amp; Design 2026
          </span>
          <h1>L'essentiel de la technologie, pensé pour votre quotidien.</h1>
          <p>
            Découvrez une sélection exigeante d'équipements audio, workspace et créatifs.
            Commande sécurisée par JWT, suivi en temps réel et gestion d'inventaire instantanée.
          </p>
        </div>
        <div className="hero-stats">
          <div className="hero-stat-card">
            <div className="hero-stat-value">{products.length}</div>
            <div className="hero-stat-label">Produits disponibles</div>
          </div>
          <div className="hero-stat-card">
            <div className="hero-stat-value">{categories.length}</div>
            <div className="hero-stat-label">Catégories curatées</div>
          </div>
          <div className="hero-stat-card">
            <div className="hero-stat-value">24h</div>
            <div className="hero-stat-label">Expédition suivie</div>
          </div>
          <div className="hero-stat-card">
            <div className="hero-stat-value">JWT</div>
            <div className="hero-stat-label">Sécurité Spring API</div>
          </div>
        </div>
      </section>

      {feedback && <div className="alert alert-error">{feedback}</div>}

      <div className="filters-bar">
        <div className="category-pills">
          <button
            type="button"
            className={`pill ${selectedCategory === '' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('')}
          >
            Tous les produits
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill ${String(selectedCategory) === String(cat.id) ? 'active' : ''}`}
              onClick={() => setSelectedCategory(String(cat.id))}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="search-controls">
          <div className="input-wrap" style={{ minWidth: 230 }}>
            <Search size={16} className="input-icon" />
            <input
              className="input with-icon"
              placeholder="Rechercher un produit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="select" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="createdAt:desc">Nouveautés</option>
            <option value="price:asc">Prix croissant</option>
            <option value="price:desc">Prix décroissant</option>
            <option value="name:asc">Nom (A-Z)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '3rem 0', textAlign: 'center', color: 'var(--ink-subtle)' }}>
          Chargement du catalogue...
        </div>
      ) : products.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--ink-subtle)' }}>
          Aucun produit ne correspond à votre recherche.
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <article key={product.id} className="card product-card">
              <Link to={`/products/${product.id}`} className="product-img-wrap">
                <img
                  src={product.imageUrl || 'https://placehold.co/600x450?text=Produit'}
                  alt={product.name}
                  className="product-img"
                />
                {product.featured && <span className="product-badge">Coup de cœur</span>}
              </Link>
              <div className="product-body">
                <span className="product-cat">{product.categoryName}</span>
                <Link to={`/products/${product.id}`}>
                  <h3 className="product-title">{product.name}</h3>
                </Link>
                <p className="product-desc">{product.description}</p>
                <div className="product-footer">
                  <div>
                    <div className="price">{formatPrice(product.price)}</div>
                    <span className={`stock-tag ${product.stockQuantity > 0 ? 'stock-ok' : 'stock-out'}`}>
                      {product.stockQuantity > 0 ? `${product.stockQuantity} en stock` : 'Rupture de stock'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={product.stockQuantity <= 0}
                    onClick={() => handleAddToCart(product.id)}
                  >
                    <ShoppingCart size={15} />
                    Ajouter
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
