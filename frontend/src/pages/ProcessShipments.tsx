import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { shipmentsApi } from '../api/client';
import type { Shipment } from '../api/client';
import { SkeletonTableRows } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import './ProcessShipments.css';

export default function ProcessShipments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [list, setList] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    shipmentsApi.list('pending').then(setList).catch(() => setList([])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (!user || (user.role !== 'agent' && user.role !== 'admin')) return null;

  return (
    <div className="process-shipments-page">
      <h1>Solicitudes pendientes de procesar</h1>
      {loading ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Tipo</th>
                <th>Peso</th>
                <th>Urgente</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <SkeletonTableRows rows={4} cols={7} />
            </tbody>
          </table>
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon="✅"
          title="No hay solicitudes pendientes"
          description="Todas las solicitudes están procesadas. Cuando lleguen nuevas, aparecerán aquí."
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
                <th>Peso</th>
                <th>Urgente</th>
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
                    <td>{s.weight_kg} kg</td>
                    <td>{s.is_urgent ? 'Sí' : 'No'}</td>
                    <td>
                      <button type="button" className="btn-sm" onClick={() => navigate(`/solicitudes/${s.id}`)}>
                        Procesar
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
