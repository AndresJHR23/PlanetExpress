import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { shipmentsApi } from '../api/client';
import type { Shipment, ShipmentStatus } from '../api/client';
import './ShipmentDetail.css';

const STATUS_OPTIONS: ShipmentStatus[] = ['pending', 'ready_for_transport', 'in_transit', 'delivered', 'cancelled'];

export default function ShipmentDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [route, setRoute] = useState('');
  const [price, setPrice] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [adminStatus, setAdminStatus] = useState('');
  const [error, setError] = useState('');
  const { addToast } = useToast();

  useEffect(() => {
    if (!id) return;
    shipmentsApi.get(id).then(setShipment).catch(() => setShipment(null)).finally(() => setLoading(false));
  }, [id]);

  if (!user || loading) return <div className="page-loading">Cargando...</div>;
  if (!shipment) return <div className="detail-page"><p>Solicitud no encontrada.</p></div>;

  const canProcess = (user.role === 'agent' || user.role === 'admin') && shipment.status === 'pending';
  const canCancel =
    (user.role === 'customer' && shipment.customer_id === user.id && shipment.status === 'pending') ||
    user.role === 'admin';
  const canForceStatus = user.role === 'admin';

  const handleProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const p = parseFloat(price);
    if (!route.trim() || isNaN(p) || p < 0) {
      setError('Ruta y precio (≥ 0) son requeridos.');
      return;
    }
    setProcessing(true);
    try {
      await shipmentsApi.process(shipment.id, { assigned_route: route.trim(), shipping_price: p });
      const updated = await shipmentsApi.get(shipment.id);
      setShipment(updated);
      setRoute('');
      setPrice('');
      addToast('success', 'Solicitud procesada y lista para transporte');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error';
      setError(msg);
      addToast('error', msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('¿Estás seguro de que quieres cancelar esta solicitud? Esta acción no se puede deshacer.')) {
      return;
    }
    setError('');
    try {
      await shipmentsApi.cancel(shipment.id, cancelReason || undefined);
      const updated = await shipmentsApi.get(shipment.id);
      setShipment(updated);
      setCancelReason('');
      addToast('success', 'Solicitud cancelada');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error';
      setError(msg);
      addToast('error', msg);
    }
  };

  const handleForceStatus = async () => {
    if (!adminStatus) return;
    setError('');
    try {
      await shipmentsApi.updateStatus(shipment.id, adminStatus);
      const updated = await shipmentsApi.get(shipment.id);
      setShipment(updated);
      addToast('success', `Estado actualizado a ${adminStatus}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error';
      setError(msg);
      addToast('error', msg);
    }
  };

  return (
    <div className="detail-page">
      <button type="button" className="back-btn" onClick={() => navigate(-1)}>← Volver</button>
      <h1>Solicitud {shipment.id.slice(0, 8)}</h1>
      <div className="detail-grid">
        <div className="detail-card">
          <h3>Origen</h3>
          <p>{shipment.origin_planet}, {shipment.origin_galaxy}</p>
          <h3>Destino</h3>
          <p>{shipment.dest_planet}, {shipment.dest_galaxy}</p>
          <p><strong>Tipo:</strong> {shipment.package_type} · <strong>Peso:</strong> {shipment.weight_kg} kg</p>
          <p><strong>Urgente:</strong> {shipment.is_urgent ? 'Sí' : 'No'}</p>
          <p><strong>Estado:</strong> {shipment.status}</p>
          {shipment.assigned_route && <p><strong>Ruta:</strong> {shipment.assigned_route}</p>}
          {shipment.shipping_price != null && <p><strong>Precio:</strong> {shipment.shipping_price}</p>}
          {shipment.cancel_reason && <p><strong>Motivo cancelación:</strong> {shipment.cancel_reason}</p>}
        </div>

        {canProcess && (
          <div className="detail-card">
            <h3>Procesar solicitud (selecciona la ruta galáctica)</h3>
            <form onSubmit={handleProcess}>
              <input
                placeholder="Ej: Corredor Omicron Persei 8, Ruta Omega-3..."
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                required
              />
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Precio (Earthican dollars)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
              {error && <p className="error">{error}</p>}
              <button type="submit" disabled={processing}>Asignar y marcar listo para transporte</button>
            </form>
          </div>
        )}

        {canCancel && shipment.status !== 'cancelled' && (
          <div className="detail-card">
            <h3>Cancelar</h3>
            <input placeholder="Motivo (opcional)" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
            <button type="button" className="btn-danger" onClick={handleCancel}>Cancelar solicitud</button>
          </div>
        )}

        {canForceStatus && (
          <div className="detail-card">
            <h3>Cambiar estado (admin)</h3>
            <select value={adminStatus} onChange={(e) => setAdminStatus(e.target.value)}>
              <option value="">Seleccionar...</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="button" onClick={handleForceStatus} disabled={!adminStatus}>Aplicar</button>
          </div>
        )}
      </div>
    </div>
  );
}
