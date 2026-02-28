import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dashboardApi, shipmentsApi } from '../api/client';
import type { Shipment } from '../api/client';
import { SkeletonCard, SkeletonTableRows } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import './Dashboard.css';

const RECENT_LIMIT = 8;
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  ready_for_transport: 'Listo',
  in_transit: 'En ruta',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

const STATS = [
  { key: 'processed', label: 'Paquetes Procesados', status: 'ready_for_transport', color: 'var(--accent)' },
  { key: 'in_transit', label: 'En Ruta', status: 'in_transit', color: '#3498db' },
  { key: 'delivered', label: 'Entregados', status: 'delivered', color: '#2ecc71' },
  { key: 'cancelled', label: 'Cancelados', status: 'cancelled', color: '#95a5a6' },
] as const;

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [stats, setStats] = useState({ processed: 0, in_transit: 0, delivered: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [recent, setRecent] = useState<Shipment[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  const loadStats = async (userTriggered = false) => {
    try {
      const s = await dashboardApi.stats();
      setStats(s);
      if (userTriggered) addToast('success', 'Datos actualizados');
    } catch {
      if (userTriggered) addToast('error', 'No se pudo actualizar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (!filter) {
      setShipments([]);
      setLoadingRecent(true);
      shipmentsApi.list()
        .then((all) => setRecent(all.slice(0, RECENT_LIMIT)))
        .catch(() => setRecent([]))
        .finally(() => setLoadingRecent(false));
      return;
    }
    setRecent([]);
    shipmentsApi.list(filter).then(setShipments).catch(() => setShipments([]));
  }, [filter]);

  if (!user || (user.role !== 'admin' && user.role !== 'agent')) {
    return null;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Panel de Control</h1>
          <p className="dashboard-subtitle">"Good news everyone — tenemos entregas en camino."</p>
        </div>
        <button type="button" className="btn-refresh" onClick={() => { setLoading(true); loadStats(true); }}>
          Actualizar
        </button>
      </div>
      {loading ? (
        <div className="stats-grid">
          {STATS.map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="stats-grid">
          {STATS.map(({ key, label, status, color }) => (
            <button
              key={key}
              type="button"
              className="stat-card"
              style={{ '--card-color': color } as React.CSSProperties}
              onClick={() => setFilter(filter === status ? null : status)}
            >
              <span className="stat-value">{stats[key as keyof typeof stats]}</span>
              <span className="stat-label">{label}</span>
            </button>
          ))}
        </div>
      )}
      {filter ? (
        <section className="filtered-list">
          <h2>Solicitudes ({filter})</h2>
          <button type="button" className="link-btn" onClick={() => setFilter(null)}>Ver todos / quitar filtro</button>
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
                {shipments.map((s) => (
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
        </section>
      ) : (
        <section className="dashboard-recent">
          <div className="dashboard-recent-header">
            <h2>Últimas solicitudes</h2>
            <Link to="/solicitudes" className="link-btn">Ver todas →</Link>
          </div>
          <p className="dashboard-recent-hint">Haz clic en una tarjeta de arriba para filtrar por estado.</p>
          {loadingRecent ? (
            <div className="table-wrap dashboard-table">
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
          ) : recent.length === 0 ? (
            <EmptyState
              icon="📦"
              title="Aún no hay solicitudes"
              description="Las solicitudes de envío aparecerán aquí cuando los clientes las creen."
            />
          ) : (
            <div className="table-wrap dashboard-table">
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
                  {recent.map((s) => (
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
        </section>
      )}
    </div>
  );
}
