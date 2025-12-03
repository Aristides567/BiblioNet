import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";
import {
  Tag,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    idcategoria: "",
    nombre: "",
    descripcion: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortField, setSortField] = useState("nombre");
  const [sortDirection, setSortDirection] = useState("asc");
  const [showActiveOnly, setShowActiveOnly] = useState(false);

  // Cargar categorías
  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/categories");
      setCategories(data.data || []);
    } catch (err) {
      console.error("Error cargando categorías:", err);
      setError("No se pudieron cargar las categorías");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setFormData({
      idcategoria: category.id,
      nombre: category.nombre || "",
      descripcion: category.descripcion || "",
    });
    setError("");
    setSuccess("");
    // Scroll suave al formulario en móvil
    if (window.innerWidth < 768) {
      document.querySelector("form")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      nombre: "",
      descripcion: "",
    });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validaciones
    if (!formData.nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }

    if (!formData.descripcion.trim()) {
      setError("La descripción es obligatoria");
      return;
    }

    try {
      if (editingId) {
        // Actualizar categoría
        const idcategoria = formData.id;
        await api.put(`/categories/update/${idcategoria}`, formData);
        setSuccess("Categoría actualizada correctamente");
      } else {
        // Crear nueva categoría
        await api.post("/categories/create", formData);
        setSuccess("Categoría creada correctamente");
      }

      resetForm();
      setEditingId(null);
      loadCategories();

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Error guardando categoría:", err);
      setError(err.response?.data?.message || "Error al guardar la categoría");
    }
  };

  const handleDelete = async (category) => {
    const id = category.id;
    if (
      !id ||
      !window.confirm(
        `¿Estás seguro de eliminar la categoría "${category.nombre}"?`
      )
    )
      return;

    try {
      setError("");
      await api.delete(`/categories/delete/${id}`);
      setSuccess("Categoría eliminada correctamente");
      loadCategories();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo eliminar la categoría");
      console.error(err);
    }
  };

  const toggleCategoryStatus = async (category) => {
    const idcategoria = category.id;
    if (!idcategoria) return;

    try {
      setError("");
      const newStatus = category.estado === "activo" ? "inactivo" : "activo";
      await api.put(`/categories/update/${idcategoria}`, {
        ...category,
        estado: newStatus,
      });

      setSuccess(
        `Categoría ${
          newStatus === "activo" ? "activada" : "desactivada"
        } correctamente`
      );
      loadCategories();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo cambiar el estado de la categoría");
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

  // Filtrar y ordenar categorías
  const filteredCategories = categories
    .filter((category) => {
      const matchesSearch =
        searchTerm === "" ||
        category.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (category.descripcion &&
          category.descripcion
            .toLowerCase()
            .includes(searchTerm.toLowerCase()));

      const matchesStatus =
        filterStatus === "all" || category.estado === filterStatus;

      if (showActiveOnly) {
        return matchesSearch && matchesStatus && category.estado === "activo";
      }

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let aValue = a[sortField] || "";
      let bValue = b[sortField] || "";

      if (sortField === "fecha_registro") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      } else {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Estadísticas
  const activeCategories = categories.filter(
    (c) => c.estado === "activo"
  ).length;
  const inactiveCategories = categories.filter(
    (c) => c.estado === "inactivo"
  ).length;

  return (
    <div className="p-3 md:p-4 lg:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">
            Gestión de Categorías
          </h1>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            Organiza y gestiona las categorías de documentos
          </p>
        </div>

        <div className="flex items-center gap-2">
          {editingId && (
            <div className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
              Editando categoría #{editingId}
            </div>
          )}
          <div className="text-sm bg-gray-100 rounded-lg px-3 py-1.5">
            {filteredCategories.length} de {categories.length} categorías
          </div>
        </div>
      </div>

      {/* Mensajes */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 md:p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 md:p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-green-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Formulario */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 md:p-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          {editingId ? (
            <span className="flex items-center gap-2">
              <Edit2 className="h-5 w-5" /> Editar Categoría
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Plus className="h-5 w-5" /> Crear Nueva Categoría
            </span>
          )}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre de la categoría *
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Programación Web"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#e39186] focus:border-transparent transition-colors"
                required
              />
              <p className="mt-1 text-xs text-gray-500">
                Nombre único que identifica la categoría
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción *
              </label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Describe el tipo de documentos que pertenecen a esta categoría..."
                rows="3"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#e39186] focus:border-transparent transition-colors resize-none"
                required
              />
              <p className="mt-1 text-xs text-gray-500">
                {formData.descripcion.length}/100 caracteres
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="px-4 py-2.5 bg-gradient-to-r from-[#e39186] to-[#d67d71] text-white rounded-lg text-sm font-medium hover:from-[#d67d71] hover:to-[#c9695c] focus:outline-none focus:ring-2 focus:ring-[#e39186] focus:ring-offset-2 transition-all flex items-center gap-2"
            >
              {editingId ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Guardar Cambios
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Crear Categoría
                </>
              )}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2.5 bg-gray-200 text-gray-800 rounded-lg text-sm font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition flex items-center gap-2"
              >
                <XCircle className="h-4 w-4" />
                Cancelar Edición
              </button>
            )}

            <div className="flex-1"></div>

            <button
              type="button"
              onClick={loadCategories}
              className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Actualizar Lista
            </button>
          </div>
        </form>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Tag className="h-5 w-5" /> Lista de Categorías
          </h2>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:flex-none md:w-64">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar categorías..."
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e39186] focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>

            <button
              onClick={() => {
                setSearchTerm("");
                setFilterStatus("all");
                setShowActiveOnly(false);
              }}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
            >
              Limpiar
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-700">Estado:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#e39186]"
            >
              <option value="all">Todos</option>
              <option value="activo">Activas</option>
              <option value="inactivo">Inactivas</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-700">
              Ordenar por:
            </span>
            <select
              value={sortField}
              onChange={(e) => handleSort(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#e39186]"
            >
              <option value="nombre">Nombre</option>
              <option value="estado">Estado</option>
              <option value="fecha_registro">Fecha de registro</option>
            </select>
            <button
              onClick={() =>
                setSortDirection(sortDirection === "asc" ? "desc" : "asc")
              }
              className="p-1.5 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              {sortDirection === "asc" ? (
                <ChevronUp className="h-4 w-4 text-gray-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-600" />
              )}
            </button>
          </div>

          <label className="flex items-center gap-2 ml-auto">
            <input
              type="checkbox"
              checked={showActiveOnly}
              onChange={(e) => setShowActiveOnly(e.target.checked)}
              className="h-4 w-4 text-[#e39186] border-gray-300 rounded focus:ring-[#e39186]"
            />
            <span className="text-xs font-medium text-gray-700">
              Solo mostrar activas
            </span>
          </label>
        </div>
      </div>

      {/* Tabla de categorías */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 md:p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-[#e39186]"></div>
            <p className="text-sm text-gray-500 mt-3">Cargando categorías...</p>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="overflow-x-auto">
            {/* Vista móvil - Cards */}
            <div className="block md:hidden divide-y divide-gray-100">
              {filteredCategories.map((category) => (
                <div key={category.id} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        {category.nombre}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            category.estado === "activo"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {category.estado === "activo" ? "Activa" : "Inactiva"}
                        </span>
                        <span className="text-xs text-gray-500">
                          ID: {category.id}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {category.descripcion || "Sin descripción"}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div>
                      <p className="text-gray-500">Registro</p>
                      <p className="font-medium">
                        {formatDate(category.fecha_registro)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Documentos</p>
                      <p className="font-medium text-[#e39186]">0 asociados</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleEdit(category)}
                      className="flex-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition flex items-center justify-center gap-1"
                    >
                      <Edit2 className="h-3 w-3" />
                      Editar
                    </button>
                    <button
                      onClick={() => toggleCategoryStatus(category)}
                      className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded text-sm font-medium hover:bg-gray-200 transition flex items-center justify-center gap-1"
                    >
                      {category.estado === "activo" ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          Desactivar
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          Activar
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(category)}
                      className="flex-1 px-3 py-1.5 bg-red-50 text-red-700 rounded text-sm font-medium hover:bg-red-100 transition flex items-center justify-center gap-1"
                    >
                      <Trash2 className="h-3 w-3" />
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
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort("id")}
                    >
                      <div className="flex items-center gap-1">
                        ID
                        {sortField === "id" &&
                          (sortDirection === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          ))}
                      </div>
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort("nombre")}
                    >
                      <div className="flex items-center gap-1">
                        Categoría
                        {sortField === "nombre" &&
                          (sortDirection === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          ))}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Descripción
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort("estado")}
                    >
                      <div className="flex items-center gap-1">
                        Estado
                        {sortField === "estado" &&
                          (sortDirection === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          ))}
                      </div>
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort("fecha_registro")}
                    >
                      <div className="flex items-center gap-1">
                        Registro
                        {sortField === "fecha_registro" &&
                          (sortDirection === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          ))}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCategories.map((category) => (
                    <tr key={category.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          #{category.id}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {category.nombre}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-xs truncate">
                          {category.descripcion || (
                            <span className="text-gray-400 italic">
                              Sin descripción
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => toggleCategoryStatus(category)}
                          className={`px-3 py-1 text-xs rounded-full font-medium cursor-pointer transition ${
                            category.estado === "activo"
                              ? "bg-green-100 text-green-800 hover:bg-green-200"
                              : "bg-red-100 text-red-800 hover:bg-red-200"
                          }`}
                        >
                          {category.estado === "activo"
                            ? "✅ Activa"
                            : "❌ Inactiva"}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(category.fecha_registro)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(category)}
                            className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-sm font-medium hover:bg-blue-100 transition flex items-center gap-1"
                          >
                            <Edit2 className="h-3 w-3" />
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(category)}
                            className="px-3 py-1.5 bg-red-50 text-red-700 rounded text-sm font-medium hover:bg-red-100 transition flex items-center gap-1"
                          >
                            <Trash2 className="h-3 w-3" />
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
            <div className="text-gray-300 text-4xl mb-3">
              <Tag className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || filterStatus !== "all" || showActiveOnly
                ? "No hay categorías que coincidan con los filtros"
                : "No hay categorías"}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchTerm || filterStatus !== "all" || showActiveOnly
                ? "Intenta con otros términos de búsqueda o filtros diferentes."
                : "Comienza creando la primera categoría usando el formulario superior."}
            </p>
          </div>
        )}
      </div>

      {/* Estadísticas */}
      {categories.length > 0 && !loading && (
        <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-800 mb-3 flex items-center gap-2">
            <BarChart3 className="h-4 w-4" /> Estadísticas de Categorías
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-3 rounded-lg shadow-sm">
              <div className="text-lg md:text-xl font-bold text-gray-900">
                {categories.length}
              </div>
              <div className="text-xs text-gray-600">Total categorías</div>
            </div>
            <div className="bg-white p-3 rounded-lg shadow-sm">
              <div className="text-lg md:text-xl font-bold text-green-600">
                {activeCategories}
              </div>
              <div className="text-xs text-gray-600">Categorías activas</div>
            </div>
            <div className="bg-white p-3 rounded-lg shadow-sm">
              <div className="text-lg md:text-xl font-bold text-red-600">
                {inactiveCategories}
              </div>
              <div className="text-xs text-gray-600">Categorías inactivas</div>
            </div>
            <div className="bg-white p-3 rounded-lg shadow-sm">
              <div className="text-lg md:text-xl font-bold text-[#e39186]">
                {categories.length > 0
                  ? Math.round((activeCategories / categories.length) * 100)
                  : 0}
                %
              </div>
              <div className="text-xs text-gray-600">Tasa de actividad</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const RefreshCw = ({ className = "h-4 w-4" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);

const Info = ({ className = "h-4 w-4" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const BarChart3 = ({ className = "h-4 w-4" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

export default AdminCategoriesPage;
