import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { shipmentsApi } from '../api/client';
import type { Shipment } from '../api/client';
import { SkeletonTableRows } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import './MyShipments.css';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  ready_for_transport: 'Listo para transporte',
  in_transit: 'En ruta',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

export default function MyShipments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [list, setList] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shipmentsApi.my().then(setList).catch(() => setList([])).finally(() => setLoading(false));
  }, []);

  if (!user || user.role !== 'customer') return null;

  return (
    <div className="my-shipments-page">
      <h1>Mis solicitudes de envío</h1>
      <button type="button" className="btn-primary" onClick={() => navigate('/nueva-solicitud')}>
        Nueva solicitud
      </button>
      {loading ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <SkeletonTableRows rows={4} cols={6} />
            </tbody>
          </table>
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon="🚀"
          title="Aún no tienes solicitudes"
          description="Crea tu primera solicitud de envío intergaláctico y la verás aquí."
          action={{ label: 'Nueva solicitud', onClick: () => navigate('/nueva-solicitud') }}
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id.slice(0, 8)}</td>
                    <td>{s.origin_planet}, {s.origin_galaxy}</td>
                    <td>{s.dest_planet}, {s.dest_galaxy}</td>
                    <td>{s.package_type}</td>
                    <td><span className={`status-badge status-${s.status}`}>{STATUS_LABELS[s.status] || s.status}</span></td>
                    <td>
                      <button type="button" className="btn-sm" onClick={() => navigate(`/solicitudes/${s.id}`)}>
                        Ver
                      </button>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
