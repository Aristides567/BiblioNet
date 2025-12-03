import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";

const AdminAssociateDocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentAuthors, setDocumentAuthors] = useState([]);
  const [documentCategories, setDocumentCategories] = useState([]);
  const [loading, setLoading] = useState({
    documents: true,
    authors: true,
    categories: true,
    relations: true
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("autores"); // "autores" o "categorias"

  // Cargar todos los datos
  useEffect(() => {
    loadDocuments();
    loadAuthors();
    loadCategories();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(prev => ({ ...prev, documents: true }));
      const { data } = await api.get("/documents");
      setDocuments(data.data || []);
    } catch (err) {
      setError("No se pudieron cargar los documentos");
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, documents: false }));
    }
  };

  const loadAuthors = async () => {
    try {
      setLoading(prev => ({ ...prev, authors: true }));
      const { data } = await api.get("/authors");
      setAuthors(data.data || []);
    } catch (err) {
      setError("No se pudieron cargar los autores");
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, authors: false }));
    }
  };

  const loadCategories = async () => {
    try {
      setLoading(prev => ({ ...prev, categories: true }));
      const { data } = await api.get("/categories");
      setCategories(data.data || []);
    } catch (err) {
      setError("No se pudieron cargar las categorías");
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, categories: false }));
    }
  };

  const loadDocumentRelations = async (documentId) => {
    if (!documentId) return;
    
    try {
      setLoading(prev => ({ ...prev, relations: true }));
      setError("");
      
      // Cargar autores del documento
      const authorsRes = await api.get(`/documents/${documentId}/authors`);
      setDocumentAuthors(authorsRes.data.data || []);
      
      // Cargar categorías del documento
      const categoriesRes = await api.get(`/documents/${documentId}/categories`);
      setDocumentCategories(categoriesRes.data.data || []);
      
    } catch (err) {
      console.error("Error cargando relaciones:", err);
      // Si los endpoints específicos no existen, simulamos la data
      // (en producción deberías crear estos endpoints)
      setDocumentAuthors([]);
      setDocumentCategories([]);
    } finally {
      setLoading(prev => ({ ...prev, relations: false }));
    }
  };

  const handleSelectDocument = (document) => {
    setSelectedDocument(document);
    loadDocumentRelations(document.id);
  };

  const handleAddAuthor = async (author) => {
    if (!selectedDocument || !author.id) return;
    
    try {
      setError("");
      await api.post(`/documents/${selectedDocument.id}/authors`, {
        documento_id: selectedDocument.id,
        autor_id: author.id
      });
      setSuccess(`Autor "${author.nombre}" asociado al documento`);
      loadDocumentRelations(selectedDocument.id);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo asociar el autor al documento");
      console.error(err);
    }
  };

  const handleRemoveAuthor = async (author) => {
    if (!selectedDocument || !author.id) return;
    if (!window.confirm(`¿Desasociar al autor "${author.nombre}" del documento?`)) return;
    
    try {
      setError("");
      await api.delete(`/documents/${selectedDocument.id}/authors/${author.id}`);
      setSuccess(`Autor "${author.nombre}" desasociado del documento`);
      loadDocumentRelations(selectedDocument.id);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo desasociar el autor del documento");
      console.error(err);
    }
  };

  const handleAddCategory = async (category) => {
    if (!selectedDocument || !category.id) return;
    
    try {
      setError("");
      await api.post(`/documents/${selectedDocument.id}/categories`, {
        documento_id: selectedDocument.id,
        categoria_id: category.id
      });
      setSuccess(`Categoría "${category.nombre}" asociada al documento`);
      loadDocumentRelations(selectedDocument.id);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo asociar la categoría al documento");
      console.error(err);
    }
  };

  const handleRemoveCategory = async (category) => {
    if (!selectedDocument || !category.id) return;
    if (!window.confirm(`¿Desasociar la categoría "${category.nombre}" del documento?`)) return;
    
    try {
      setError("");
      await api.delete(`/documents/${selectedDocument.id}/categories/${category.id}`);
      setSuccess(`Categoría "${category.nombre}" desasociada del documento`);
      loadDocumentRelations(selectedDocument.id);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("No se pudo desasociar la categoría del documento");
      console.error(err);
    }
  };

  // Filtrar autores que NO están asociados al documento seleccionado
  const availableAuthors = authors.filter(author => 
    !documentAuthors.some(da => da.id === author.id)
  );

  // Filtrar categorías que NO están asociadas al documento seleccionado
  const availableCategories = categories.filter(category => 
    !documentCategories.some(dc => dc.id === category.id)
  );

  const isLoading = loading.documents || loading.authors || loading.categories;

  return (
    <div className="p-3 md:p-4 lg:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Gestión de Relaciones de Documentos</h1>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            Asocia autores y categorías a los documentos
          </p>
        </div>
        
        <div className="text-sm bg-gray-100 rounded-lg px-3 py-1.5">
          {documents.length} docs • {authors.length} aut • {categories.length} cat
        </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Panel izquierdo: Selección de documento */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 md:p-5">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">📄 Seleccionar Documento</h2>
          
          {loading.documents ? (
            <div className="p-4 text-center">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
              <p className="text-sm text-gray-500 mt-2">Cargando documentos...</p>
            </div>
          ) : documents.length > 0 ? (
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar documento..."
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onChange={(e) => {
                    // Aquí podrías implementar búsqueda en tiempo real
                  }}
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  🔍
                </div>
              </div>
              
              <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className={`p-3 border-b border-gray-100 last:border-b-0 cursor-pointer hover:bg-gray-50 transition ${
                      selectedDocument?.id === doc.id ? "bg-blue-50 border-l-4 border-l-blue-500" : ""
                    }`}
                    onClick={() => handleSelectDocument(doc)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{doc.titulo}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            doc.tipo === 'Libro' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {doc.tipo}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            doc.status === 'Disponible' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {doc.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {doc.descripcion || 'Sin descripción'}
                        </p>
                      </div>
                      <div className="text-xs text-gray-500 ml-2">
                        ID: {doc.id}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-6 text-center">
              <div className="text-gray-300 text-4xl mb-3">📄</div>
              <p className="text-gray-500">No hay documentos disponibles</p>
            </div>
          )}
          
          {selectedDocument && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-semibold text-blue-800 mb-2">Documento seleccionado:</h3>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{selectedDocument.titulo}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {selectedDocument.tipo} • {selectedDocument.lenguaje} • {selectedDocument.ano_publicacion}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedDocument(null);
                    setDocumentAuthors([]);
                    setDocumentCategories([]);
                  }}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  ✖
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Panel derecho: Gestión de relaciones */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 md:p-5">
          {!selectedDocument ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="text-gray-300 text-5xl mb-4">📝</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Selecciona un documento</h3>
              <p className="text-gray-500 max-w-sm">
                Selecciona un documento de la lista para gestionar sus autores y categorías asociadas.
              </p>
            </div>
          ) : (
            <>
              <div className="flex border-b border-gray-200 mb-4">
                <button
                  className={`flex-1 py-2 text-sm font-medium ${
                    activeTab === "autores"
                      ? "text-blue-600 border-b-2 border-blue-500"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  onClick={() => setActiveTab("autores")}
                >
                  👥 Autores ({documentAuthors.length})
                </button>
                <button
                  className={`flex-1 py-2 text-sm font-medium ${
                    activeTab === "categorias"
                      ? "text-blue-600 border-b-2 border-blue-500"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  onClick={() => setActiveTab("categorias")}
                >
                  🏷️ Categorías ({documentCategories.length})
                </button>
              </div>

              {loading.relations ? (
                <div className="p-8 text-center">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
                  <p className="text-sm text-gray-500 mt-2">Cargando relaciones...</p>
                </div>
              ) : (
                <>
                  {/* Pestaña de Autores */}
                  {activeTab === "autores" && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">Autores asociados</h3>
                        {documentAuthors.length > 0 ? (
                          <div className="space-y-2">
                            {documentAuthors.map((author) => (
                              <div
                                key={author.id}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100"
                              >
                                <div>
                                  <span className="font-medium text-gray-900">{author.nombre}</span>
                                  {author.nacionalidad && (
                                    <span className="text-xs text-gray-500 ml-2">
                                      ({author.nacionalidad})
                                    </span>
                                  )}
                                </div>
                                <button
                                  onClick={() => handleRemoveAuthor(author)}
                                  className="text-xs text-red-600 hover:text-red-800 px-2 py-1 hover:bg-red-50 rounded"
                                >
                                  Desasociar
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-3 text-center bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-500">No hay autores asociados</p>
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">Agregar autores</h3>
                        {availableAuthors.length > 0 ? (
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {availableAuthors.map((author) => (
                              <div
                                key={author.id}
                                className="flex items-center justify-between p-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                              >
                                <div>
                                  <span className="font-medium text-gray-900">{author.nombre}</span>
                                  {author.biografia && (
                                    <p className="text-xs text-gray-500 truncate max-w-xs">
                                      {author.biografia}
                                    </p>
                                  )}
                                </div>
                                <button
                                  onClick={() => handleAddAuthor(author)}
                                  className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 hover:bg-blue-50 rounded"
                                >
                                  Asociar
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-3 text-center bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-500">
                              {authors.length === 0 ? 'No hay autores disponibles' : 'Todos los autores ya están asociados'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Pestaña de Categorías */}
                  {activeTab === "categorias" && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">Categorías asociadas</h3>
                        {documentCategories.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {documentCategories.map((category) => (
                              <div
                                key={category.id}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100"
                              >
                                <div>
                                  <span className="font-medium text-gray-900">{category.nombre}</span>
                                  {category.descripcion && (
                                    <p className="text-xs text-gray-500">{category.descripcion}</p>
                                  )}
                                </div>
                                <button
                                  onClick={() => handleRemoveCategory(category)}
                                  className="text-xs text-red-600 hover:text-red-800 px-2 py-1 hover:bg-red-50 rounded"
                                >
                                  Desasociar
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-3 text-center bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-500">No hay categorías asociadas</p>
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">Agregar categorías</h3>
                        {availableCategories.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                            {availableCategories.map((category) => (
                              <div
                                key={category.id}
                                className="flex flex-col p-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                              >
                                <div className="flex justify-between items-start mb-1">
                                  <span className="font-medium text-gray-900">{category.nombre}</span>
                                  <button
                                    onClick={() => handleAddCategory(category)}
                                    className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 hover:bg-blue-50 rounded"
                                  >
                                    Asociar
                                  </button>
                                </div>
                                {category.descripcion && (
                                  <p className="text-xs text-gray-500 line-clamp-2">{category.descripcion}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-3 text-center bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-500">
                              {categories.length === 0 ? 'No hay categorías disponibles' : 'Todas las categorías ya están asociadas'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Panel de información y estadísticas */}
      <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-800 mb-3">📊 Información del Sistema</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <div className="text-lg md:text-xl font-bold text-gray-900">{documents.length}</div>
            <div className="text-xs text-gray-600">Documentos totales</div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <div className="text-lg md:text-xl font-bold text-gray-900">{authors.length}</div>
            <div className="text-xs text-gray-600">Autores registrados</div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <div className="text-lg md:text-xl font-bold text-gray-900">{categories.length}</div>
            <div className="text-xs text-gray-600">Categorías disponibles</div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <div className="text-lg md:text-xl font-bold text-gray-900">
              {selectedDocument ? documentAuthors.length + documentCategories.length : '--'}
            </div>
            <div className="text-xs text-gray-600">Relaciones del doc seleccionado</div>
          </div>
        </div>
        
        {selectedDocument && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Resumen del documento seleccionado:</h4>
            <div className="text-xs text-gray-600 space-y-1">
              <p><span className="font-medium">Autores asociados:</span> {documentAuthors.map(a => a.nombre).join(', ') || 'Ninguno'}</p>
              <p><span className="font-medium">Categorías asociadas:</span> {documentCategories.map(c => c.nombre).join(', ') || 'Ninguna'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAssociateDocumentsPage;