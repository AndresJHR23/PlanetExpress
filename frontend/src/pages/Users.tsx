import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usersApi } from '../api/client';
import type { User, UserRole } from '../api/client';
import './Users.css';

export default function Users() {
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();
  const [list, setList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi.list().then(setList).catch(() => setList([])).finally(() => setLoading(false));
  }, []);

  if (!currentUser || currentUser.role !== 'admin') return null;

  const updateRole = async (id: string, role: UserRole) => {
    try {
      await usersApi.updateRole(id, role);
      setList((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      addToast('success', 'Rol actualizado');
    } catch {
      addToast('error', 'No se pudo actualizar el rol');
    }
  };

  const updateStatus = async (id: string, is_active: boolean) => {
    try {
      await usersApi.updateStatus(id, is_active);
      setList((prev) => prev.map((u) => (u.id === id ? { ...u, is_active } : u)));
      addToast('success', is_active ? 'Usuario activado' : 'Usuario desactivado');
    } catch {
      addToast('error', 'No se pudo actualizar el estado');
    }
  };

  return (
    <div className="users-page">
      <h1>Gestión de usuarios</h1>
      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Email</th>
                <th>Nombre</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  <td>{u.email}</td>
                  <td>{u.full_name}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) => updateRole(u.id, e.target.value as UserRole)}
                      disabled={u.id === currentUser.id}
                    >
                      <option value="admin">admin</option>
                      <option value="agent">agent</option>
                      <option value="customer">customer</option>
                    </select>
                  </td>
                  <td>{u.is_active ? 'Activo' : 'Inactivo'}</td>
                  <td>
                    {u.id !== currentUser.id && (
                      <button
                        type="button"
                        className={u.is_active ? 'btn-warn' : 'btn-ok'}
                        onClick={() => updateStatus(u.id, !u.is_active)}
                      >
                        {u.is_active ? 'Desactivar' : 'Activar'}
                      </button>
                    )}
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
