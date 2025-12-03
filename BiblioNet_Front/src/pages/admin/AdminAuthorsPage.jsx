import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";

const getAuthorId = (author) => author.id ?? author.idautor ?? author._id;

const AdminAuthorsPage = () => {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    idautor: "",
    nombre: "",
    biografia: "",
    nacionalidad: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterNationality, setFilterNationality] = useState("all");

  const nacionalidades = [
    { code: "sv", name: "🇸🇻 Salvadoreño" },
    { code: "mx", name: "🇲🇽 Mexicano" },
    { code: "es", name: "🇪🇸 Español" },
    { code: "us", name: "🇺🇸 Estadounidense" },
    { code: "ar", name: "🇦🇷 Argentino" },
    { code: "co", name: "🇨🇴 Colombiano" },
    { code: "pe", name: "🇵🇪 Peruano" },
    { code: "cl", name: "🇨🇱 Chileno" },
    { code: "br", name: "🇧🇷 Brasileño" },
    { code: "fr", name: "🇫🇷 Francés" },
    { code: "de", name: "🇩🇪 Alemán" },
    { code: "it", name: "🇮🇹 Italiano" },
    { code: "jp", name: "🇯🇵 Japonés" },
    { code: "cn", name: "🇨🇳 Chino" },
    { code: "kr", name: "🇰🇷 Coreano" },
    { code: "gb", name: "🇬🇧 Británico" },
  ];

  const loadAuthors = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/authors");
      setAuthors(data.data || []);
    } catch (err) {
      setError("No se pudieron cargar los autores");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuthors();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (author) => {
    setEditingId(getAuthorId(author));
    setFormData({
      idautor: author.id,
      nombre: author.nombre || "",
      biografia: author.biografia || "",
      nacionalidad: author.nacionalidad || "",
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
      biografia: "",
      nacionalidad: "",
    });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    // Validaciones básicas
    if (!formData.nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }

    try {
      if (editingId) {
        // Actualizar autor
        const idautor = formData.idautor
        console.log(idautor)
        
        await api.put(`/authors/update/${idautor}`, formData);
        setSuccess("Autor actualizado correctamente");
      } else {
        // Crear nuevo autor
        await api.post("/authors/create", formData);
        setSuccess("Autor creado correctamente");
      }
      
      resetForm();
      setEditingId(null);
      loadAuthors();
      
      // Auto-ocultar mensaje de éxito
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Error al guardar el autor");
    }
  };

  const handleDelete = async (author) => {
    const id = getAuthorId(author);
    if (!id || !window.confirm(`¿Estás seguro de eliminar al autor "${author.nombre}"?`)) return;
    
    try {
      setError("");
      await api.delete(`/authors/delete/${id}`);
      setSuccess("Autor eliminado correctamente");
      loadAuthors();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo eliminar el autor");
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

  const getNationalityName = (code) => {
    if (!code) return "No especificada";
    const nationality = nacionalidades.find(n => n.code === code);
    return nationality ? nationality.name : `🇺🇳 ${code}`;
  };

  // Filtrar autores
  const filteredAuthors = authors.filter(author => {
    const matchesSearch = searchTerm === "" || 
      author.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (author.biografia && author.biografia.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesNationality = filterNationality === "all" || author.nacionalidad === filterNationality;
    
    return matchesSearch && matchesNationality;
  });

  // Obtener nacionalidades únicas para el filtro
  const authorNationalities = [...new Set(authors.map(author => author.nacionalidad).filter(Boolean))];

  return (
    <div className="p-3 md:p-4 lg:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Gestión de Autores</h1>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            {filteredAuthors.length} de {authors.length} autores mostrados
          </p>
        </div>
        {editingId && (
          <div className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
            Editando autor #{editingId}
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
          {editingId ? "✏️ Editar Autor" : "➕ Crear Nuevo Autor"}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nombre completo *
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Gabriel García Márquez"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nacionalidad
              </label>
              <select
                name="nacionalidad"
                value={formData.nacionalidad}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Seleccionar nacionalidad</option>
                {nacionalidades.map((nacionalidad) => (
                  <option key={nacionalidad.code} value={nacionalidad.code}>
                    {nacionalidad.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Biografía
              </label>
              <textarea
                name="biografia"
                value={formData.biografia}
                onChange={handleChange}
                placeholder="Describe la vida, obra y logros del autor..."
                rows="4"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                Caracteres: {formData.biografia.length}/1000
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
            >
              {editingId ? "💾 Guardar Cambios" : "✅ Crear Autor"}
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
              onClick={loadAuthors}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition flex items-center gap-2"
            >
              🔄 Actualizar Lista
            </button>
          </div>
        </form>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-800">✍️ Lista de Autores</h2>
          
          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:flex-none md:w-64">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nombre, biografía..."
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                🔍
              </div>
            </div>
            
            <button
              onClick={() => {
                setSearchTerm("");
                setFilterNationality("all");
              }}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
            >
              Limpiar
            </button>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-700">Nacionalidad:</span>
            <select
              value={filterNationality}
              onChange={(e) => setFilterNationality(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">Todas</option>
              {authorNationalities.map((code) => {
                const nationality = nacionalidades.find(n => n.code === code);
                return (
                  <option key={code} value={code}>
                    {nationality ? nationality.name : `🇺🇳 ${code}`}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de autores */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 md:p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-blue-600"></div>
            <p className="text-sm text-gray-500 mt-3">Cargando autores...</p>
          </div>
        ) : filteredAuthors.length > 0 ? (
          <div className="overflow-x-auto">
            {/* Vista móvil - Cards */}
            <div className="block md:hidden divide-y divide-gray-100">
              {filteredAuthors.map((author) => (
                <div key={getAuthorId(author)} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{author.nombre}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-600">
                          {getNationalityName(author.nacionalidad)}
                        </span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">
                          Registro: {formatDate(author.fecha_registro)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {author.biografia && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-gray-700 mb-1">Biografía:</p>
                      <p className="text-sm text-gray-600 line-clamp-3">{author.biografia}</p>
                    </div>
                  )}
                  
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleEdit(author)}
                      className="flex-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(author)}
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
                      Autor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nacionalidad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Biografía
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
                  {filteredAuthors.map((author) => (
                    <tr key={getAuthorId(author)} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">#{author.id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{author.nombre}</div>
                        <div className="text-xs text-gray-500">
                          ID: {author.id}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">
                          {getNationalityName(author.nacionalidad)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-md line-clamp-3">
                          {author.biografia || (
                            <span className="text-gray-400 italic">Sin biografía</span>
                          )}
                        </div>
                        {author.biografia && (
                          <div className="text-xs text-gray-500 mt-1">
                            {author.biografia.length} caracteres
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(author.fecha_registro)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(author)}
                            className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(author)}
                            className="px-3 py-1.5 bg-red-50 text-red-700 rounded text-sm font-medium hover:bg-red-100 transition"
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
            <div className="text-gray-300 text-4xl mb-3">✍️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || filterNationality !== "all" 
                ? "No hay autores que coincidan con los filtros" 
                : "No hay autores"}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchTerm || filterNationality !== "all"
                ? "Intenta con otros términos de búsqueda o filtros diferentes."
                : "Comienza creando el primer autor usando el formulario superior."}
            </p>
          </div>
        )}
      </div>

      {/* Estadísticas */}
      {authors.length > 0 && !loading && (
        <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-800 mb-3">📊 Estadísticas</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-lg md:text-xl font-bold text-gray-900">{authors.length}</div>
              <div className="text-xs text-gray-600">Total autores</div>
            </div>
            <div className="text-center">
              <div className="text-lg md:text-xl font-bold text-gray-900">
                {authors.filter(a => a.biografia && a.biografia.trim().length > 0).length}
              </div>
              <div className="text-xs text-gray-600">Con biografía</div>
            </div>
            <div className="text-center">
              <div className="text-lg md:text-xl font-bold text-gray-900">
                {authorNationalities.length}
              </div>
              <div className="text-xs text-gray-600">Nacionalidades</div>
            </div>
            <div className="text-center">
              <div className="text-lg md:text-xl font-bold text-gray-900">
                {Math.round(authors.reduce((sum, a) => sum + (a.biografia?.length || 0), 0) / Math.max(authors.length, 1))}
              </div>
              <div className="text-xs text-gray-600">Prom. biografía</div>
            </div>
          </div>
        </div>
      )}

      {/* Información de ayuda */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">💡 Información</h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Los campos marcados con * son obligatorios</li>
          <li>• La biografía puede incluir información sobre la vida, obras principales y logros del autor</li>
          <li>• Usa los filtros para encontrar autores específicos por nombre o nacionalidad</li>
          <li>• Las nacionalidades se muestran con banderas para una fácil identificación</li>
          <li>• Para editar, haz clic en "Editar" en la lista de autores</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminAuthorsPage;