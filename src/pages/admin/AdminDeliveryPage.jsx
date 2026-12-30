import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';

export function AdminDeliveryPage() {
  const { showToast } = useToast();
  const { refreshSettings } = useStore();
  const [zones, setZones] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [newZone, setNewZone] = useState({
    pincode: '',
    area: '',
    city: 'Nagpur',
    state: 'Maharashtra',
  });
  const [config, setConfig] = useState({
    deliveryCharge: 40,
    freeDeliveryThreshold: 599,
    estimatedDeliveryTime: '60 – 90 Minutes',
  });

  const load = async () => {
    setLoadError('');
    try {
      const [zRes, sRes] = await Promise.all([
        apiRequest('/api/admin/zones'),
        apiRequest('/api/admin/settings'),
      ]);
      setZones(zRes.zones || []);
      if (sRes.settings) {
        setConfig({
          deliveryCharge: sRes.settings.deliveryCharge,
          freeDeliveryThreshold: sRes.settings.freeDeliveryThreshold,
          estimatedDeliveryTime: sRes.settings.estimatedDeliveryTime,
        });
      }
    } catch (err) {
      setLoadError(err.message || 'Failed to load delivery zones.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/settings', { method: 'PUT', body: config });
      await refreshSettings();
      showToast('Delivery settings updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/zones', { method: 'POST', body: newZone });
      showToast(`Added PIN code ${newZone.pincode}.`);
      setNewZone({ pincode: '', area: '', city: 'Nagpur', state: 'Maharashtra' });
      await load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteZone = async (id) => {
    try {
      await apiRequest(`/api/admin/zones/${id}`, { method: 'DELETE' });
      showToast('PIN code removed.');
      await load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
          Delivery Setup
        </p>
        <h2 className="text-[26px] sm:text-[34px] font-extrabold text-[#1f2937] leading-tight mt-0.5">
          Delivery Areas &amp; Charges
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Set delivery fee, free delivery amount, and Nagpur PIN codes where you deliver.
        </p>
      </div>

      {/* Global Delivery Rules */}
      {loadError && <ErrorBanner message={loadError} onRetry={load} />}
      <form
        onSubmit={handleSaveConfig}
        className="rounded-[8px] bg-white p-6 border border-black/10 space-y-4"
      >
        <h3 className="font-display text-[26px] text-[#234386]">Delivery Fees & ETA</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Delivery Charge (₹)
            </label>
            <input
              type="number"
              min={0}
              value={config.deliveryCharge}
              onChange={(e) => setConfig({ ...config, deliveryCharge: Number(e.target.value) })}
              className="editorial-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Free Delivery Above (₹)
            </label>
            <input
              type="number"
              min={0}
              value={config.freeDeliveryThreshold}
              onChange={(e) =>
                setConfig({ ...config, freeDeliveryThreshold: Number(e.target.value) })
              }
              className="editorial-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Estimated Delivery Time
            </label>
            <input
              value={config.estimatedDeliveryTime}
              onChange={(e) => setConfig({ ...config, estimatedDeliveryTime: e.target.value })}
              className="editorial-input"
            />
          </div>
        </div>
        <Button type="submit" size="sm">
          Save Delivery Rules
        </Button>
      </form>

      {/* Add PIN Code */}
      <form
        onSubmit={handleAddZone}
        className="rounded-[8px] bg-white p-6 border border-black/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label htmlFor="pin-input" className="block text-xs font-medium text-[#234386] mb-1">PIN Code *</label>
          <input
            id="pin-input"
            required
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={newZone.pincode}
            onChange={(e) =>
              setNewZone({ ...newZone, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
            }
            placeholder="440012"
            className="editorial-input !py-2"
          />
        </div>
        <div>
          <label htmlFor="area-input" className="block text-xs font-medium text-[#234386] mb-1">Area *</label>
          <input
            id="area-input"
            required
            value={newZone.area}
            onChange={(e) => setNewZone({ ...newZone, area: e.target.value })}
            placeholder="Sitabuldi, Dhantoli"
            className="editorial-input !py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#234386] mb-1">City *</label>
          <input
            required
            value={newZone.city}
            onChange={(e) => setNewZone({ ...newZone, city: e.target.value })}
            className="editorial-input !py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#234386] mb-1">State</label>
          <input
            value={newZone.state}
            onChange={(e) => setNewZone({ ...newZone, state: e.target.value })}
            className="editorial-input !py-2"
          />
        </div>
        <Button type="submit" size="sm">
          <Plus className="h-4 w-4" />
          Add PIN
        </Button>
      </form>

      {/* Supported PINs List */}
      <div className="rounded-[8px] bg-white border border-black/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-black/10 font-nav text-[10px] tracking-[0.14em] text-black/50 bg-[#fbf9f6]">
              <th className="p-4">PIN Code</th>
              <th className="p-4">Area</th>
              <th className="p-4">City</th>
              <th className="p-4">State</th>
              <th className="p-4 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {zones.map((z) => (
              <tr key={z._id}>
                <td className="p-4 font-semibold text-[#234386]">{z.pincode}</td>
                <td className="p-4">{z.area}</td>
                <td className="p-4">{z.city}</td>
                <td className="p-4">{z.state}</td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDeleteZone(z._id)}
                    aria-label={`Remove PIN code ${z.pincode}`}
                    title={`Remove PIN code ${z.pincode}`}
                    className="text-black/35 hover:text-[#ed7328] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
