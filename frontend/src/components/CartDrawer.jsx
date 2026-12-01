import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

export default function CartDrawer() {
  const { cart, isOpen, setIsOpen, updateQuantity, removeItem, refreshCart } = useCart();
  const navigate = useNavigate();
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [shipping, setShipping] = useState({
    shippingAddress: '',
    shippingCity: '',
    shippingPostalCode: '',
    phone: '',
  });

  if (!isOpen) return null;

  const handleClose = () => {
    setCheckoutMode(false);
    setError('');
    setIsOpen(false);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/orders', shipping);
      await refreshCart();
      setCheckoutMode(false);
      setIsOpen(false);
      setShipping({ shippingAddress: '', shippingCity: '', shippingPostalCode: '', phone: '' });
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de valider la commande');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={handleClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={20} />
            <h3>{checkoutMode ? 'Finaliser la commande' : `Mon panier (${cart.totalItems || 0})`}</h3>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleClose}>
            <X size={16} />
          </button>
        </div>

        <div className="drawer-body">
          {error && <div className="alert alert-error">{error}</div>}

          {!cart.items || cart.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--ink-subtle)' }}>
              <ShoppingBag size={40} style={{ opacity: 0.35, marginBottom: '0.75rem' }} />
              <p style={{ margin: 0, fontWeight: 600 }}>Votre panier est vide</p>
              <p style={{ fontSize: '0.85rem' }}>Parcourez le catalogue pour ajouter des produits.</p>
            </div>
          ) : checkoutMode ? (
            <form id="checkout-form" onSubmit={handlePlaceOrder}>
              <div className="form-group">
                <label className="form-label">Adresse de livraison</label>
                <input
                  className="input"
                  required
                  placeholder="Ex: 24 Boulevard Anfa"
                  value={shipping.shippingAddress}
                  onChange={(e) => setShipping({ ...shipping, shippingAddress: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Ville</label>
                  <input
                    className="input"
                    required
                    placeholder="Casablanca"
                    value={shipping.shippingCity}
                    onChange={(e) => setShipping({ ...shipping, shippingCity: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Code postal</label>
                  <input
                    className="input"
                    required
                    placeholder="20000"
                    value={shipping.shippingPostalCode}
                    onChange={(e) => setShipping({ ...shipping, shippingPostalCode: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input
                  className="input"
                  required
                  placeholder="+212 6 00 00 00 00"
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                />
              </div>
              <div className="card" style={{ padding: '0.85rem', background: 'var(--bg)' }}>
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
                  Récapitulatif ({cart.totalItems} articles)
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                  <span>Total à payer</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
              </div>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {cart.items.map((item) => (
                <div
                  key={item.itemId}
                  className="card"
                  style={{ padding: '0.75rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}
                >
                  <img
                    src={item.productImageUrl || 'https://placehold.co/120x90?text=Produit'}
                    alt={item.productName}
                    style={{ width: 68, height: 68, borderRadius: 10, objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.productName}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-subtle)' }}>
                      {formatPrice(item.unitPrice)} / unité
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.45rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => updateQuantity(item.itemId, item.quantity - 1)}
                      >
                        <Minus size={13} />
                      </button>
                      <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={item.quantity >= item.availableStock}
                        onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>{formatPrice(item.lineTotal)}</div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      style={{ marginTop: '0.4rem' }}
                      onClick={() => removeItem(item.itemId)}
                      aria-label="Supprimer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.items && cart.items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
              <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Sous-total</span>
              <span className="price">{formatPrice(cart.subtotal)}</span>
            </div>
            {checkoutMode ? (
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                  onClick={() => setCheckoutMode(false)}
                >
                  Retour
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="btn btn-accent"
                  style={{ flex: 2 }}
                  disabled={submitting}
                >
                  {submitting ? 'Validation...' : 'Confirmer la commande'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-accent"
                style={{ width: '100%' }}
                onClick={() => setCheckoutMode(true)}
              >
                Passer la commande
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
