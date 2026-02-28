import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { shipmentsApi } from '../api/client';
import type { ShipmentCreate, PackageType } from '../api/client';
import './CreateShipment.css';

const PACKAGE_TYPES: PackageType[] = ['regular', 'fragile', 'weapons'];

export default function CreateShipment() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [form, setForm] = useState<ShipmentCreate>({
    origin_galaxy: '',
    origin_planet: '',
    dest_galaxy: '',
    dest_planet: '',
    package_type: 'regular',
    weight_kg: 0,
    is_urgent: false,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.weight_kg <= 0 || form.weight_kg > 9999.99) {
      setError('Peso debe ser mayor a 0 y máximo 9999.99 kg');
      return;
    }
    if (form.origin_galaxy === form.dest_galaxy && form.origin_planet === form.dest_planet) {
      setError('Origen y destino no pueden ser iguales');
      return;
    }
    try {
      const s = await shipmentsApi.create(form);
      setSuccess(s.id);
      addToast('success', `Solicitud creada. Seguimiento: ${s.id.slice(0, 8)}`);
      setForm({
        origin_galaxy: '',
        origin_planet: '',
        dest_galaxy: '',
        dest_planet: '',
        package_type: 'regular',
        weight_kg: 0,
        is_urgent: false,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al crear la solicitud';
      setError(msg);
      addToast('error', msg);
    }
  };

  if (!user || user.role !== 'customer') return null;

  return (
    <div className="create-shipment-page">
      <h1>Nueva solicitud de envío</h1>
      {success && (
        <div className="success-msg">
          Solicitud creada. Número de seguimiento: <strong>{success.slice(0, 8)}</strong>
          <button type="button" onClick={() => navigate('/mis-envios')}>Ver mis envíos</button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="shipment-form">
        <label>Galaxia de origen *</label>
        <input
          maxLength={100}
          value={form.origin_galaxy}
          onChange={(e) => setForm((f) => ({ ...f, origin_galaxy: e.target.value }))}
          required
        />
        <label>Planeta de origen *</label>
        <input
          maxLength={100}
          value={form.origin_planet}
          onChange={(e) => setForm((f) => ({ ...f, origin_planet: e.target.value }))}
          required
        />
        <label>Galaxia de destino *</label>
        <input
          maxLength={100}
          value={form.dest_galaxy}
          onChange={(e) => setForm((f) => ({ ...f, dest_galaxy: e.target.value }))}
          required
        />
        <label>Planeta de destino *</label>
        <input
          maxLength={100}
          value={form.dest_planet}
          onChange={(e) => setForm((f) => ({ ...f, dest_planet: e.target.value }))}
          required
        />
        <label>Tipo de paquete *</label>
        <select
          value={form.package_type}
          onChange={(e) => setForm((f) => ({ ...f, package_type: e.target.value as PackageType }))}
        >
          {PACKAGE_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <label>Peso (kg) *</label>
        <input
          type="number"
          step="0.01"
          min="0.01"
          max="9999.99"
          value={form.weight_kg || ''}
          onChange={(e) => setForm((f) => ({ ...f, weight_kg: Number(e.target.value) || 0 }))}
          required
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={form.is_urgent}
            onChange={(e) => setForm((f) => ({ ...f, is_urgent: e.target.checked }))}
          />
          ¿Es urgente?
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Enviar solicitud</button>
      </form>
    </div>
  );
}
