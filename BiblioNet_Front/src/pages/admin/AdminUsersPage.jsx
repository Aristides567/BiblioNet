import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";

const getUserId = (user) => user.id ?? user.idusuario ?? user._id;

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    telefono: "",
    direccion: "",
    tipo: "admin",
    estado: true,
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/users");
      setUsers(data.data || []);
    } catch (err) {
      setError("No se pudieron cargar los usuarios");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? e.target.checked : value 
    }));
  };

  const handleEdit = (user) => {
    setEditingId(getUserId(user));
    setFormData({
      idusuario: user.id,
      nombre: user.nombre || "",
      email: user.email || "",
      password: "", // No mostrar password actual por seguridad
      telefono: user.telefono || "",
      direccion: user.direccion || "",
      tipo: user.tipo || "usuario",
      estado: user.estado ?? true,
    });
    // Scroll suave al formulario
    document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      nombre: "",
      email: "",
      password: "",
      telefono: "",
      direccion: "",
      tipo: "admin",
      estado: true,
    });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    // Validaciones básicas
    if (!formData.nombre.trim() || !formData.email.trim()) {
      setError("Nombre y email son obligatorios");
      return;
    }

    if (!editingId && !formData.password) {
      setError("La contraseña es obligatoria para crear un usuario");
      return;
    }

    try {
      if (editingId) {
        // Actualizar usuario (sin password si está vacío)
        const dataToSend = { ...formData };
        if (!dataToSend.password) {
          delete dataToSend.password; // No enviar password vacío
        }
        
        await api.put(`/users/update/${editingId}`, dataToSend);
        setSuccess("Usuario actualizado correctamente");
      } else {
        // Crear nuevo usuario
        await api.post("/users/create", formData);
        setSuccess("Usuario creado correctamente");
      }
      
      resetForm();
      setEditingId(null);
      loadUsers();
      
      // Auto-ocultar mensaje de éxito
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Error al guardar el usuario");
    }
  };

  const handleDelete = async (user) => {
    const id = getUserId(user);
    if (!id || !window.confirm(`¿Estás seguro de eliminar al usuario ${user.nombre}?`)) return;
    
    try {
      setError("");
      await api.delete(`/users/delete/${id}`);
      setSuccess("Usuario eliminado correctamente");
      loadUsers();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo eliminar el usuario");
      console.error(err);
    }
  };

  const toggleUserStatus = async (user) => {
    const id = getUserId(user);
    if (!id) return;
    
    try {
      setError("");
      const newStatus = !user.estado;
      await api.put(`/users/update/${id}`, { estado: newStatus });
      setSuccess(`Usuario ${newStatus ? "activado" : "desactivado"} correctamente`);
      loadUsers();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo cambiar el estado del usuario");
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-3 md:p-4 lg:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            {users.length} {users.length === 1 ? 'usuario' : 'usuarios'} registrados
          </p>
        </div>
        {editingId && (
          <div className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
            Editando usuario #{editingId}
          </div>
        )}
      </div>

      {/* Mensajes */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 md:p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-red-500">⚠️</div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 md:p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-green-500">✓</div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Formulario */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 md:p-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          {editingId ? "✏️ Editar Usuario" : "➕ Crear Nuevo Usuario"}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nombre completo *
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Juan Pérez"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="ejemplo@correo.com"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Contraseña {!editingId && '*'}
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={editingId ? "Dejar en blanco para no cambiar" : "Mínimo 6 caracteres"}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required={!editingId}
              />
              {editingId && (
                <p className="text-xs text-gray-500 mt-1">Dejar vacío para mantener la actual</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Teléfono
              </label>
              <input
                type="text"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                placeholder="Ej: 7912-3456"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Dirección
              </label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                placeholder="Ej: San Salvador, Colonia..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Tipo de usuario
              </label>
              <select
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="admin">Administrador</option>
                <option value="usuario">Usuario normal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Estado
              </label>
              <div className="flex items-center h-10">
                <label className="inline-flex items-center">
                  <input
                    type="checkbox"
                    name="estado"
                    checked={formData.estado}
                    onChange={handleChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    {formData.estado ? "Activo" : "Inactivo"}
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
            >
              {editingId ? "💾 Guardar Cambios" : "✅ Crear Usuario"}
            </button>
            
            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg text-sm font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition"
              >
                ✖ Cancelar Edición
              </button>
            )}
            
            <div className="flex-1"></div>
            
            <button
              type="button"
              onClick={loadUsers}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition flex items-center gap-2"
            >
              🔄 Actualizar Lista
            </button>
          </div>
        </form>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 md:p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">👥 Lista de Usuarios</h2>
          <p className="text-xs md:text-sm text-gray-500 mt-1">Gestiona todos los usuarios del sistema</p>
        </div>

        {loading ? (
          <div className="p-8 md:p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-blue-600"></div>
            <p className="text-sm text-gray-500 mt-3">Cargando usuarios...</p>
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            {/* Vista móvil - Cards */}
            <div className="block md:hidden divide-y divide-gray-100">
              {users.map((user) => (
                <div key={getUserId(user)} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{user.nombre}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.tipo === 'admin' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {user.tipo === 'admin' ? 'Admin' : 'Usuario'}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.estado 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.estado ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div>
                      <p className="text-gray-500">Teléfono</p>
                      <p className="font-medium">{user.telefono || 'No registrado'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Registro</p>
                      <p className="font-medium">{formatDate(user.fecha_registro)}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleEdit(user)}
                      className="flex-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => toggleUserStatus(user)}
                      className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded text-sm font-medium hover:bg-gray-200 transition"
                    >
                      {user.estado ? 'Desactivar' : 'Activar'}
                    </button>
                    <button
                      onClick={() => handleDelete(user)}
                      className="flex-1 px-3 py-1.5 bg-red-50 text-red-700 rounded text-sm font-medium hover:bg-red-100 transition"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Vista desktop - Tabla */}
            <div className="hidden md:block">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contacto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registro
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={getUserId(user)} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">#{user.id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.nombre}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{user.telefono || '-'}</div>
                        <div className="text-xs text-gray-500 truncate max-w-xs">{user.direccion || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                          user.tipo === 'admin' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {user.tipo === 'admin' ? 'Administrador' : 'Usuario'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => toggleUserStatus(user)}
                          className={`px-2.5 py-1 text-xs rounded-full font-medium cursor-pointer transition ${
                            user.estado 
                              ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {user.estado ? '✅ Activo' : '❌ Inactivo'}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(user.fecha_registro)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(user)}
                            className="px-3 py-1 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(user)}
                            className="px-3 py-1 bg-red-50 text-red-700 rounded text-sm font-medium hover:bg-red-100 transition"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-8 md:p-12 text-center">
            <div className="text-gray-300 text-4xl mb-3">👤</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay usuarios</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              No se han encontrado usuarios en el sistema. Comienza creando el primero.
            </p>
          </div>
        )}
      </div>

      {/* Información de ayuda */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">💡 Información</h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Los campos marcados con * son obligatorios</li>
          <li>• Los administradores tienen acceso completo al sistema</li>
          <li>• Los usuarios inactivos no pueden iniciar sesión</li>
          <li>• Para editar, haz clic en "Editar" en la lista de usuarios</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminUsersPage;