import api from "../../api/axiosInstance";
import { useEffect, useState } from "react";

const AdminDashboardPage = () => {
  const [documents, setDocuments] = useState([]);
  const [userActivity, setUserActivity] = useState([]);
  const [topDocuments, setTopDocuments] = useState([]);
  const [loading, setLoading] = useState({
    documents: true,
    users: true,
    top: true
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Cargar lista de documentos
        const docsResponse = await api.get("admin/dashboard/documents/summary");
        setDocuments(docsResponse.data.data || []);
        setLoading(prev => ({ ...prev, documents: false }));
      } catch (err) {
        console.error("Error cargando documentos:", err);
        setLoading(prev => ({ ...prev, documents: false }));
        setError("Error al cargar documentos");
      }

      try {
        // Cargar actividad de usuarios
        const usersResponse = await api.get("admin/dashboard/users/activity");
        setUserActivity(usersResponse.data.data || []);
        setLoading(prev => ({ ...prev, users: false }));
      } catch (err) {
        console.error("Error cargando actividad de usuarios:", err);
        setLoading(prev => ({ ...prev, users: false }));
      }

      try {
        // Cargar top de documentos
        const topResponse = await api.get("admin/dashboard/documents/top");
        setTopDocuments(topResponse.data.data || []);
        setLoading(prev => ({ ...prev, top: false }));
      } catch (err) {
        console.error("Error cargando top de documentos:", err);
        setLoading(prev => ({ ...prev, top: false }));
      }
    };

    loadDashboardData();
  }, []);

  const isLoading = loading.documents || loading.users || loading.top;

  // Calcular estadísticas
  const totalDocuments = documents.length;
  const totalUsers = userActivity.length;
  const availableDocuments = documents.filter(doc => doc.status === "Disponible").length;
  const totalFavorites = documents.reduce((sum, doc) => sum + (doc.total_favoritos || 0), 0);
  const totalLikes = documents.reduce((sum, doc) => sum + (doc.total_me_gusta || 0), 0);

  return (
    <div className="p-3 md:p-4 lg:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 md:gap-3">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800">Panel de Administración</h1>
        <div className="text-xs md:text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-lg">
          {isLoading ? "Cargando..." : `${totalDocuments} docs · ${totalUsers} users`}
        </div>
      </div>
      
      {/* Tarjetas de resumen - Responsive */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3 md:p-4 lg:p-5">
          <h3 className="text-xs md:text-sm font-medium text-gray-500">Total Documentos</h3>
          <p className="text-lg md:text-xl lg:text-2xl font-bold mt-1 md:mt-2 text-gray-800">
            {isLoading ? "..." : totalDocuments}
          </p>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            <span>En sistema</span>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3 md:p-4 lg:p-5">
          <h3 className="text-xs md:text-sm font-medium text-gray-500">Disponibles</h3>
          <p className="text-lg md:text-xl lg:text-2xl font-bold mt-1 md:mt-2 text-gray-800">
            {isLoading ? "..." : availableDocuments}
          </p>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Para lectura</span>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3 md:p-4 lg:p-5">
          <h3 className="text-xs md:text-sm font-medium text-gray-500">Usuarios Activos</h3>
          <p className="text-lg md:text-xl lg:text-2xl font-bold mt-1 md:mt-2 text-gray-800">
            {isLoading ? "..." : totalUsers}
          </p>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            <span>Registrados</span>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3 md:p-4 lg:p-5">
          <h3 className="text-xs md:text-sm font-medium text-gray-500">Total Favoritos</h3>
          <p className="text-lg md:text-xl lg:text-2xl font-bold mt-1 md:mt-2 text-gray-800">
            {isLoading ? "..." : totalFavorites}
          </p>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
            <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
            <span>Marcados</span>
          </div>
        </div>
      </div>

      {/* Grid de dos columnas en desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Top documentos */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          <div className="p-4 md:p-5 border-b border-gray-100">
            <h2 className="text-base md:text-lg font-semibold text-gray-800">📈 Documentos Populares</h2>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Más me gustas recibidos</p>
          </div>
          
          {loading.top ? (
            <div className="p-6 md:p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
              <p className="text-sm text-gray-500 mt-3">Cargando documentos populares...</p>
            </div>
          ) : topDocuments.length > 0 ? (
            <div className="overflow-x-auto">
              {/* Vista móvil - Cards */}
              <div className="block lg:hidden divide-y divide-gray-100">
                {topDocuments.map((doc, index) => (
                  <div key={doc.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-600">#{index + 1}</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {doc.titulo}
                        </h3>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                            <span>{doc.popularidad} popularidad</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-100">
                            <span>❤️</span>
                            <span>{doc.total_me_gusta || 0} me gusta</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Vista desktop - Tabla */}
              <div className="hidden lg:block">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        #
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Título
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Popularidad
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Me Gusta
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {topDocuments.map((doc, index) => (
                      <tr key={doc.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
                            <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                            {doc.titulo}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {doc.popularidad}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <span className="text-red-400 mr-1">❤️</span>
                            {doc.total_me_gusta || 0}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-8 text-center">
              <div className="text-gray-300 text-4xl mb-3">📊</div>
              <p className="text-sm text-gray-500">No hay datos de documentos populares</p>
            </div>
          )}
        </div>

        {/* Actividad de usuarios */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          <div className="p-4 md:p-5 border-b border-gray-100">
            <h2 className="text-base md:text-lg font-semibold text-gray-800">👥 Actividad de Usuarios</h2>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Resumen de actividad reciente</p>
          </div>
          
          {loading.users ? (
            <div className="p-6 md:p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
              <p className="text-sm text-gray-500 mt-3">Cargando actividad...</p>
            </div>
          ) : userActivity.length > 0 ? (
            <div className="overflow-x-auto">
              {/* Vista móvil - Cards */}
              <div className="block lg:hidden divide-y divide-gray-100">
                {userActivity.slice(0, 4).map((user) => (
                  <div key={user.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center">
                            <span className="text-sm font-semibold text-purple-600">
                              {user.nombre ? user.nombre.charAt(0).toUpperCase() : "U"}
                            </span>
                          </div>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {user.nombre || `Usuario ${user.id}`}
                          </h3>
                          <p className="text-xs text-gray-500">ID: {user.id}</p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-100">
                      <div className="text-center">
                        <div className="text-xs font-semibold text-blue-600">
                          {user.total_documentos_subidos || 0}
                        </div>
                        <div className="text-xs text-gray-500">Subidos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-semibold text-green-600">
                          {user.total_me_gusta_dados || 0}
                        </div>
                        <div className="text-xs text-gray-500">Me gusta</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-semibold text-yellow-600">
                          {user.total_favoritos_marcados || 0}
                        </div>
                        <div className="text-xs text-gray-500">Favoritos</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Vista desktop - Tabla */}
              <div className="hidden lg:block">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Usuario
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subidos
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Me Gusta
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Favoritos
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {userActivity.slice(0, 5).map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center mr-3">
                              <span className="text-xs font-semibold text-purple-600">
                                {user.nombre ? user.nombre.charAt(0).toUpperCase() : "U"}
                              </span>
                            </div>
                            <div className="text-sm font-medium text-gray-900">
                              {user.nombre || `Usuario ${user.id}`}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                            {user.total_documentos_subidos || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-green-50 text-green-700">
                            {user.total_me_gusta_dados || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-yellow-50 text-yellow-700">
                            {user.total_favoritos_marcados || 0}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-8 text-center">
              <div className="text-gray-300 text-4xl mb-3">👤</div>
              <p className="text-sm text-gray-500">No hay datos de usuarios</p>
            </div>
          )}
        </div>
      </div>

      {/* Documentos recientes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-4 md:p-5 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base md:text-lg font-semibold text-gray-800">📄 Documentos Recientes</h2>
              <p className="text-xs md:text-sm text-gray-500 mt-1">Últimos documentos agregados</p>
            </div>
            {documents.length > 0 && (
              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
                {documents.length} documentos total
              </span>
            )}
          </div>
        </div>
        
        {loading.documents ? (
          <div className="p-6 md:p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
            <p className="text-sm text-gray-500 mt-3">Cargando documentos...</p>
          </div>
        ) : documents.length > 0 ? (
          <div className="overflow-x-auto">
            {/* Vista móvil - Cards */}
            <div className="block md:hidden divide-y divide-gray-100">
              {documents.slice(0, 3).map((doc) => (
                <div key={doc.id} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-sm font-medium text-gray-900 flex-1 pr-2 line-clamp-2">
                      {doc.titulo || "Sin título"}
                    </h3>
                    <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                      doc.status === "Disponible" 
                        ? "bg-green-100 text-green-800" 
                        : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {doc.status || "Desconocido"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">{doc.tipo || "Sin tipo"}</p>
                  <div className="flex justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-gray-500">👁️</span>
                        <span>{doc.total_me_gusta || 0}</span>
                      </div>
                      <div className="w-px h-3 bg-gray-200"></div>
                      <div className="flex items-center gap-1">
                        <span className="text-gray-500">⭐</span>
                        <span>{doc.total_favoritos || 0}</span>
                      </div>
                    </div>
                    <div className="text-gray-400 text-xs">
                      ID: {doc.id}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Vista tablet y desktop - Tabla */}
            <div className="hidden md:block">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Título
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Me Gusta
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Favoritos
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {documents.slice(0, 5).map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50">
                      <td className="px-4 lg:px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                          {doc.titulo || "Sin título"}
                        </div>
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {doc.tipo || "Sin tipo"}
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          doc.status === "Disponible" 
                            ? "bg-green-100 text-green-800" 
                            : "bg-yellow-100 text-yellow-800"
                        }`}>
                          {doc.status || "Desconocido"}
                        </span>
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <span className="text-red-400 mr-1">❤️</span>
                          {doc.total_me_gusta || 0}
                        </div>
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <span className="text-yellow-400 mr-1">⭐</span>
                          {doc.total_favoritos || 0}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-6 md:p-8 text-center">
            <div className="text-gray-300 text-4xl mb-3">📄</div>
            <p className="text-sm text-gray-500">No hay documentos disponibles</p>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-red-500">⚠️</div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      {!isLoading && (
        <div className="text-center text-xs text-gray-400 pt-4 border-t border-gray-100">
          <p>Última actualización: {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
          <p className="mt-1">Total de me gustas: {totalLikes} • Favoritos: {totalFavorites}</p>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;