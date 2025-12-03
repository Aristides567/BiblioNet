import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";

const getDocumentId = (doc) => doc.id ?? doc.iddocumento ?? doc._id;

const AdminDocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    url_documento: "",
    lenguaje: "es",
    publicacion: "",
    ano_publicacion: "",
    isbn: "",
    status: "Disponible",
    tipo: "Libro",
    subido_por: 1,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/documents");
      setDocuments(data.data || []);
    } catch (err) {
      setError("No se pudieron cargar los documentos");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (doc) => {
    setEditingId(getDocumentId(doc));
    setFormData({
      titulo: doc.titulo || "",
      descripcion: doc.descripcion || "",
      url_documento: doc.url_documento || "",
      lenguaje: doc.lenguaje || "es",
      publicacion: doc.publicacion || "",
      ano_publicacion: doc.ano_publicacion?.toString() || "",
      isbn: doc.isbn || "",
      status: doc.status || "Disponible",
      tipo: doc.tipo || "Libro",
      subido_por: doc.subido_por || 1,
    });
    // Scroll suave al formulario
    document.querySelector("form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      titulo: "",
      descripcion: "",
      url_documento: "",
      lenguaje: "es",
      publicacion: "",
      ano_publicacion: "",
      isbn: "",
      status: "Disponible",
      tipo: "Libro",
      subido_por: 1,
    });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validaciones básicas
    if (!formData.titulo.trim()) {
      setError("El título es obligatorio");
      return;
    }

    if (!formData.url_documento.trim()) {
      setError("La URL del documento es obligatoria");
      return;
    }

    try {
      const dataToSend = {
        ...formData,
        ano_publicacion: formData.ano_publicacion
          ? parseInt(formData.ano_publicacion, 10)
          : null,
      };

      if (editingId) {
        // Actualizar documento
        await api.put(`/documents/update/${editingId}`, dataToSend);
        setSuccess("Documento actualizado correctamente");
      } else {
        // Crear nuevo documento
        await api.post("/documents/create", dataToSend);
        setSuccess("Documento creado correctamente");
      }

      resetForm();
      setEditingId(null);
      loadDocuments();

      // Auto-ocultar mensaje de éxito
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Error al guardar el documento");
    }
  };

  const handleDelete = async (doc) => {
    const id = getDocumentId(doc);
    if (
      !id ||
      !window.confirm(`¿Estás seguro de eliminar el documento "${doc.titulo}"?`)
    )
      return;

    try {
      setError("");
      await api.delete(`/documents/delete/${id}`);
      setSuccess("Documento eliminado correctamente");
      loadDocuments();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo eliminar el documento");
      console.error(err);
    }
  };

  const toggleDocumentStatus = async (doc) => {
    const id = getDocumentId(doc);
    if (!id) return;

    try {
      setError("");
      const newStatus =
        doc.status === "Disponible" ? "No disponible" : "Disponible";
      await api.put(`/documents/update/${id}`, { status: newStatus });
      setSuccess(`Documento marcado como ${newStatus.toLowerCase()}`);
      loadDocuments();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo cambiar el estado del documento");
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Filtrar documentos
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      searchTerm === "" ||
      doc.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.descripcion &&
        doc.descripcion.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (doc.publicacion &&
        doc.publicacion.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = filterType === "all" || doc.tipo === filterType;
    const matchesStatus = filterStatus === "all" || doc.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Obtener tipos únicos para el filtro
  const documentTypes = [...new Set(documents.map((doc) => doc.tipo))];

  return (
    <div className="p-3 md:p-4 lg:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">
            Gestión de Documentos
          </h1>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            {filteredDocuments.length} de {documents.length} documentos
            mostrados
          </p>
        </div>
        {editingId && (
          <div className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
            Editando documento #{editingId}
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
          {editingId ? "✏️ Editar Documento" : "➕ Crear Nuevo Documento"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Título *
              </label>
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                placeholder="Ej: Introducción a Node.js"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                URL del documento *
              </label>
              <input
                type="text"
                name="url_documento"
                value={formData.url_documento}
                onChange={handleChange}
                placeholder="https://ejemplo.com/documento.pdf"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Tipo
              </label>
              <select
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Libro">Libro</option>
                <option value="Articulo">Artículo</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Disponible">Disponible</option>
                <option value="No disponible">No disponible</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Lenguaje
              </label>
              <select
                name="lenguaje"
                value={formData.lenguaje}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="es">Español</option>
                <option value="en">Inglés</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Año de publicación
              </label>
              <input
                type="number"
                name="ano_publicacion"
                value={formData.ano_publicacion}
                onChange={handleChange}
                min="1900"
                max="2100"
                placeholder="2025"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Editorial / Publicación
              </label>
              <input
                type="text"
                name="publicacion"
                value={formData.publicacion}
                onChange={handleChange}
                placeholder="Ej: Editorial X"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                ISBN
              </label>
              <input
                type="text"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange}
                placeholder="987-654-321"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Describe el contenido del documento..."
                rows="3"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
            >
              {editingId ? "💾 Guardar Cambios" : "✅ Crear Documento"}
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
              onClick={loadDocuments}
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
          <h2 className="text-lg font-semibold text-gray-800">
            📚 Lista de Documentos
          </h2>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:flex-none md:w-64">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por título, descripción..."
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                🔍
              </div>
            </div>

            <button
              onClick={() => {
                setSearchTerm("");
                setFilterType("all");
                setFilterStatus("all");
              }}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
            >
              Limpiar
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-700">Tipo:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">Todos</option>
              {documentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-700">Estado:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">Todos</option>
              <option value="Disponible">Disponible</option>
              <option value="No disponible">No disponible</option>
              <option value="En revisión">En revisión</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de documentos */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 md:p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-blue-600"></div>
            <p className="text-sm text-gray-500 mt-3">Cargando documentos...</p>
          </div>
        ) : filteredDocuments.length > 0 ? (
          <div className="overflow-x-auto">
            {/* Vista móvil - Cards */}
            <div className="block md:hidden divide-y divide-gray-100">
              {filteredDocuments.map((doc) => (
                <div key={getDocumentId(doc)} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 line-clamp-2">
                        {doc.titulo}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {doc.publicacion || "Sin editorial"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 ml-2">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          doc.tipo === "Libro"
                            ? "bg-purple-100 text-purple-800"
                            : doc.tipo === "Artículo"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {doc.tipo}
                      </span>
                      <button
                        onClick={() => toggleDocumentStatus(doc)}
                        className={`px-2 py-1 text-xs rounded-full transition ${
                          doc.status === "Disponible"
                            ? "bg-green-100 text-green-800 hover:bg-green-200"
                            : "bg-red-100 text-red-800 hover:bg-red-200"
                        }`}
                      >
                        {doc.status === "Disponible" ? "✓" : "✗"}
                      </button>
                    </div>
                  </div>

                  {doc.descripcion && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {doc.descripcion}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div>
                      <p className="text-gray-500">Año</p>
                      <p className="font-medium">
                        {doc.ano_publicacion || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">ISBN</p>
                      <p className="font-medium">{doc.isbn || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Idioma</p>
                      <p className="font-medium">
                        {doc.lenguaje === "es"
                          ? "🇪🇸 Español"
                          : doc.lenguaje === "en"
                          ? "🇬🇧 Inglés"
                          : doc.lenguaje}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Actualizado</p>
                      <p className="font-medium">
                        {formatDate(doc.fecha_actualizada)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleEdit(doc)}
                      className="flex-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition"
                    >
                      Editar
                    </button>
                    <a
                      href={doc.url_documento}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-1.5 bg-green-50 text-green-700 rounded text-sm font-medium hover:bg-green-100 transition text-center"
                    >
                      Ver PDF
                    </a>
                    <button
                      onClick={() => handleDelete(doc)}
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
                      Documento
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Detalles
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo / Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actualización
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredDocuments.map((doc) => (
                    <tr key={getDocumentId(doc)} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          #{doc.id}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {doc.titulo}
                          </div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {doc.descripcion || "Sin descripción"}
                          </div>
                          <div className="text-xs text-blue-600 mt-1 truncate max-w-xs">
                            <a
                              href={doc.url_documento}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {doc.url_documento}
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="text-sm">
                            <span className="text-gray-500">Editorial: </span>
                            <span className="text-gray-900">
                              {doc.publicacion || "-"}
                            </span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500">Año: </span>
                            <span className="text-gray-900">
                              {doc.ano_publicacion || "-"}
                            </span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500">ISBN: </span>
                            <span className="text-gray-900">
                              {doc.isbn || "-"}
                            </span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500">Idioma: </span>
                            <span className="text-gray-900">
                              {doc.lenguaje === "es"
                                ? "🇪🇸 Español"
                                : doc.lenguaje === "en"
                                ? "🇬🇧 Inglés"
                                : doc.lenguaje}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <span
                            className={`px-2.5 py-1 text-xs rounded-full font-medium block ${
                              doc.tipo === "Libro"
                                ? "bg-purple-100 text-purple-800"
                                : doc.tipo === "Artículo"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {doc.tipo}
                          </span>
                          <button
                            onClick={() => toggleDocumentStatus(doc)}
                            className={`px-2.5 py-1 text-xs rounded-full font-medium w-full cursor-pointer transition ${
                              doc.status === "Disponible"
                                ? "bg-green-100 text-green-800 hover:bg-green-200"
                                : "bg-red-100 text-red-800 hover:bg-red-200"
                            }`}
                          >
                            {doc.status}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(doc.fecha_actualizada)}
                        </div>
                        <div className="text-xs text-gray-500">
                          Registro: {formatDate(doc.fecha_registro)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleEdit(doc)}
                            className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition"
                          >
                            Editar
                          </button>
                          <a
                            href={doc.url_documento}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-green-50 text-green-700 rounded text-sm font-medium hover:bg-green-100 transition text-center"
                          >
                            Ver PDF
                          </a>
                          <button
                            onClick={() => handleDelete(doc)}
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
            <div className="text-gray-300 text-4xl mb-3">📄</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || filterType !== "all" || filterStatus !== "all"
                ? "No hay documentos que coincidan con los filtros"
                : "No hay documentos"}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchTerm || filterType !== "all" || filterStatus !== "all"
                ? "Intenta con otros términos de búsqueda o filtros diferentes."
                : "Comienza creando el primer documento usando el formulario superior."}
            </p>
          </div>
        )}
      </div>

      {/* Información de ayuda */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">
          💡 Información
        </h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Los campos marcados con * son obligatorios</li>
          <li>
            • La URL debe ser accesible públicamente para visualizar el
            documento
          </li>
          <li>
            • Puedes cambiar el estado del documento con un clic en la tabla
          </li>
          <li>• Usa los filtros para encontrar documentos específicos</li>
          <li>
            • Haz clic en "Ver PDF" para abrir el documento en una nueva pestaña
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AdminDocumentsPage;
