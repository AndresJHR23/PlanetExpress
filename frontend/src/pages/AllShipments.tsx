import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { shipmentsApi } from '../api/client';
import type { Shipment, ShipmentStatus } from '../api/client';
import './AllShipments.css';

const STATUSES: ShipmentStatus[] = ['pending', 'ready_for_transport', 'in_transit', 'delivered', 'cancelled'];

export default function AllShipments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [list, setList] = useState<Shipment[]>([]);
  const [filter, setFilter] = useState<ShipmentStatus | ''>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = filter ? shipmentsApi.list(filter) : shipmentsApi.list();
    load.then(setList).catch(() => setList([])).finally(() => setLoading(false));
  }, [filter]);

  if (!user || (user.role !== 'admin' && user.role !== 'agent')) return null;

  return (
    <div className="all-shipments-page">
      <h1>Todas las solicitudes</h1>
      <select value={filter} onChange={(e) => setFilter(e.target.value as ShipmentStatus | '')}>
        <option value="">Todos los estados</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      {loading ? (
        <p>Cargando...</p>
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
                  <td>{s.status}</td>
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
