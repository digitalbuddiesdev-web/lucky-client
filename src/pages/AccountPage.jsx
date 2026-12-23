import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Package, Plus, Trash2, User, RotateCcw } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { PREP_STYLE_OPTIONS } from '../lib/constants';
import { formatDateTime, formatINR } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { StatusBadge } from '../components/shop/StatusBadge';
import { ErrorBanner } from '../components/ui/ErrorBanner';

export function AccountPage() {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState('');
  const [profile, setProfile] = useState({ name: '', mobile: '' });
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [deleteAddrId, setDeleteAddrId] = useState(null);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: '',
    mobile: '',
    houseStreet: '',
    area: '',
    city: 'Nagpur',
    state: 'Maharashtra',
    pincode: '',
  });

  const loadMyOrders = async () => {
    setOrdersError('');
    try {
      const d = await apiRequest('/api/orders/my');
      setOrders(d.orders || []);
    } catch (err) {
      setOrdersError(err.message || 'Unable to load your order history.');
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setProfile({ name: user.name || '', mobile: user.mobile || '' });
    loadMyOrders();
  }, [user, navigate]);

  if (!user) return null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/api/auth/profile', { method: 'PUT', body: profile });
      setUser(data.user);
      showToast('Profile updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/api/auth/addresses', { method: 'POST', body: newAddr });
      setUser(data.user);
      setShowAddrForm(false);
      setNewAddr({
        label: 'Home',
        fullName: '',
        mobile: '',
        houseStreet: '',
        area: '',
        city: 'Nagpur',
        state: 'Maharashtra',
        pincode: '',
      });
      showToast('Address saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAddress = (id) => {
    setDeleteAddrId(id);
  };

  const confirmDeleteAddress = async () => {
    if (!deleteAddrId) return;
    try {
      const data = await apiRequest(`/api/auth/addresses/${deleteAddrId}`, { method: 'DELETE' });
      setUser(data.user);
      setDeleteAddrId(null);
      showToast('Address removed.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReorder = (order) => {
    let addedCount = 0;
    order.items.forEach((item) => {
      if (item.product) {
        const prepStyle = PREP_STYLE_OPTIONS.includes(item.prepStyle)
          ? item.prepStyle
          : PREP_STYLE_OPTIONS[0];
        const ok = addItem(
          {
            _id: item.product,
            name: item.name,
            pricePerKg: item.pricePerKg,
            images: item.image ? [item.image] : ['/images/cat-curry-cut.jpg'],
            availableWeightsGrams: [250, 500, 750, 1000, 1500, 2000, 3000],
          },
          item.weightGrams,
          item.quantity,
          prepStyle,
          {
            weightRangeLabel: item.weightRangeLabel || '',
            expectedDressedLabel: item.expectedDressedLabel || '',
          }
        );
        if (ok) addedCount += 1;
      }
    });
    if (addedCount > 0) {
      showToast(`Added items from ${order.orderId} to your cart!`, 'success');
    } else {
      showToast('Could not add items from this order to cart.', 'error');
    }
  };

  return (
    <div className="bg-[#fbf9f6] paper-grain py-12 sm:py-16 min-h-[75vh]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow-label text-[#ed7328]">Customer Account</p>
            <h1 className="font-display text-[30px] sm:text-[42px] text-[#1f2937] leading-tight mt-1">
              Hello, {user.name}
            </h1>
          </div>
          <Button
            variant="outlineIndigo"
            size="sm"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile & Addresses */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-[8px] bg-white p-6 border border-black/10 space-y-4"
            >
              <h2 className="font-display text-[28px] text-[#234386] flex items-center gap-2">
                <User className="h-5 w-5 text-[#ed7328]" />
                Profile Information
              </h2>
              <div>
                <label className="block text-xs font-medium text-[#234386] mb-1">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="editorial-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234386] mb-1">Email</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="editorial-input opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234386] mb-1">Mobile</label>
                <input
                  type="tel"
                  value={profile.mobile}
                  onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                  className="editorial-input"
                />
              </div>
              <Button type="submit" size="sm">
                Save Changes
              </Button>
            </form>

            {/* Saved Addresses */}
            <div className="rounded-[8px] bg-white p-6 border border-black/10 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[28px] text-[#234386] flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#ed7328]" />
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#234386] hover:text-[#ed7328] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add New
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="rounded-[8px] bg-[#fbf9f6] p-4 border border-black/10 space-y-3"
                >
                  <input
                    required
                    placeholder="Label (Home / Office)"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    className="editorial-input !py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Recipient Full Name"
                    value={newAddr.fullName}
                    onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                    className="editorial-input !py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Mobile Number"
                    value={newAddr.mobile}
                    onChange={(e) => setNewAddr({ ...newAddr, mobile: e.target.value })}
                    className="editorial-input !py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="House No. & Street"
                    value={newAddr.houseStreet}
                    onChange={(e) => setNewAddr({ ...newAddr, houseStreet: e.target.value })}
                    className="editorial-input !py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Area"
                      value={newAddr.area}
                      onChange={(e) => setNewAddr({ ...newAddr, area: e.target.value })}
                      className="editorial-input !py-2 text-xs"
                    />
                    <input
                      required
                      maxLength={6}
                      placeholder="PIN Code"
                      value={newAddr.pincode}
                      onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                      className="editorial-input !py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="City"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      className="editorial-input !py-2 text-xs"
                    />
                    <input
                      required
                      placeholder="State"
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      className="editorial-input !py-2 text-xs"
                    />
                  </div>
                  <Button type="submit" size="sm">
                    Save Address
                  </Button>
                </form>
              )}

              <div className="space-y-3">
                {user.savedAddresses?.length ? (
                  user.savedAddresses.map((addr) => (
                    <div
                      key={addr._id}
                      className="flex items-start justify-between gap-3 rounded-[8px] border border-black/10 p-3.5 text-xs bg-[#fbf9f6]"
                    >
                      <div>
                        <span className="font-nav text-[10px] tracking-[0.14em] text-[#ed7328]">
                          {addr.label}
                        </span>
                        <p className="font-semibold text-[#234386] mt-0.5">
                          {addr.fullName} · {addr.mobile}
                        </p>
                        <p className="text-black/70 mt-0.5">
                          {addr.houseStreet}, {addr.area}, {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="text-black/35 hover:text-[#ed7328] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-black/55">No saved addresses yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Order History */}
          <div className="lg:col-span-7">
            <div className="rounded-[8px] bg-white p-6 sm:p-7 border border-black/10 space-y-5">
              <h2 className="font-display text-[30px] text-[#234386] flex items-center gap-2">
                <Package className="h-5 w-5 text-[#ed7328]" />
                Order History
              </h2>

              {ordersError && (
                <ErrorBanner message={ordersError} onRetry={loadMyOrders} />
              )}
              {orders.length === 0 && !ordersError ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-black/60">You have not placed any orders yet.</p>
                  <Button to="/shop" size="sm" className="mt-4">
                    Explore All Cuts
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="rounded-[8px] border border-black/10 p-4 bg-[#fbf9f6] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-display text-[22px] text-[#234386]">
                            {order.orderId}
                          </span>
                          <span className="block text-[11px] text-black/55">
                            {formatDateTime(order.createdAt)}
                          </span>
                        </div>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="text-xs text-black/75 space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {item.name} ({item.weightLabel} × {item.quantity})
                            </span>
                            <span className="font-medium">{formatINR(item.lineTotal)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/10 text-xs">
                        <span className="font-semibold text-[#234386]">
                          Total: {formatINR(order.totalAmount)} ({order.paymentMethod})
                        </span>
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => handleReorder(order)}
                            className="inline-flex items-center gap-1 font-nav text-[10px] tracking-[0.14em] text-[#234386] hover:text-[#ed7328] cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Reorder
                          </button>
                          <Link
                            to={`/track-order?orderId=${order.orderId}`}
                            className="font-nav text-[10px] tracking-[0.14em] text-[#ed7328] hover:underline"
                          >
                            Track Order →
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteAddrId)}
        onClose={() => setDeleteAddrId(null)}
        onConfirm={confirmDeleteAddress}
        title="Remove Saved Address?"
        message="Are you sure you want to remove this saved delivery address?"
        confirmLabel="Remove Address"
      />
    </div>
  );
}
