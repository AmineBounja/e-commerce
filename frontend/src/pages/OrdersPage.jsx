import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, XCircle } from 'lucide-react';
import api from '../api/client';
import { formatDate, formatPrice, ORDER_STATUS_LABELS } from '../utils/formatters';

const TRACKING_STEPS = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = () => {
    setLoading(true);
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data))
      .catch(() => setError('Impossible de charger vos commandes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (orderId) => {
    try {
      setError('');
      await api.post(`/orders/${orderId}/cancel`);
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Impossible d'annuler cette commande");
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem' }}>Suivi de mes commandes</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--ink-subtle)', fontSize: '0.9rem' }}>
            Consultez l'avancement en temps réel de vos achats et expéditions.
          </p>
        </div>
        <Link to="/" className="btn btn-outline btn-sm">
          Continuer mes achats
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--ink-subtle)' }}>Chargement des commandes...</p>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <PackageCheck size={42} style={{ opacity: 0.35, marginBottom: '0.75rem' }} />
          <h3>Aucune commande pour le moment</h3>
          <p style={{ color: 'var(--ink-subtle)' }}>Ajoutez des produits à votre panier pour passer votre première commande.</p>
          <Link to="/" className="btn btn-primary">
            Découvrir le catalogue
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((order) => {
            const currentIndex = TRACKING_STEPS.indexOf(order.status);
            return (
              <div key={order.id} className="card" style={{ padding: '1.35rem' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    paddingBottom: '0.9rem',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{order.orderNumber}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-subtle)' }}>
                      Passée le {formatDate(order.createdAt)} • Livraison : {order.shippingAddress},{' '}
                      {order.shippingPostalCode} {order.shippingCity}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className={`status-badge status-${order.status}`}>
                      {ORDER_STATUS_LABELS[order.status] || order.status}
                    </span>
                    <span className="price">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>

                {order.status !== 'CANCELLED' && (
                  <div className="timeline">
                    {TRACKING_STEPS.map((step, idx) => (
                      <div key={step} className={`timeline-step ${idx <= currentIndex ? 'reached' : ''}`}>
                        {ORDER_STATUS_LABELS[step]}
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.75rem' }}>
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.88rem',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      <span>
                        {item.productName} × {item.quantity}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{formatPrice(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                {order.status === 'PENDING' && (
                  <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(order.id)}
                    >
                      <XCircle size={14} /> Annuler la commande
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
