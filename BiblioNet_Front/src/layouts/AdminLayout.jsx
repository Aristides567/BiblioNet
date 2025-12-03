import { useState, useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  BookCheck,
  UserCog,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Home,
  Settings,
  BarChart3,
  Tag,
} from "lucide-react";

const AdminLayout = ({ onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [getUser, setUser] = useState(null);
  const location = useLocation();

  const navigationItems = [
    {
      path: "/admin",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
      end: true,
    },
    {
      path: "/admin/users",
      label: "Usuarios",
      icon: <Users className="h-5 w-5" />,
    },
    {
      path: "/admin/documents",
      label: "Documentos",
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      path: "/admin/associate-documents",
      label: "Asociar Documentos",
      icon: <BookCheck className="h-5 w-5" />,
    },
    {
      path: "/admin/authors",
      label: "Autores",
      icon: <UserCog className="h-5 w-5" />,
    },
    {
      path: "/admin/categories",
      label: "Categorías",
      icon: <Tag className="h-5 w-5" />,
    }
  ];

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const getPageTitle = () => {
    const currentItem = navigationItems.find(
      (item) =>
        location.pathname === item.path ||
        (item.path !== "/admin" && location.pathname.startsWith(item.path))
    );
    return currentItem?.label || "Panel de Administración";
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setUser(user);
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={toggleMobileMenu}
          className="p-2 rounded-lg bg-white shadow-md text-gray-700 hover:bg-gray-100 transition-colors"
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Sidebar para desktop */}
      <aside
        className={`
          hidden lg:flex lg:flex-col w-64 bg-gradient-to-b from-[#e39186] to-[#d67d71] 
          text-white shadow-xl fixed inset-y-0 left-0 z-40
          ${sidebarOpen ? "translate-x-0" : ""}
        `}
      >
        {/* Logo y header del sidebar */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">BiblioNet</h1>
              <p className="text-xs text-white/70">Admin Panel</p>
            </div>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-1 rounded-md text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => `
                  flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200
                  ${
                    isActive
                      ? "bg-white text-[#e39186] shadow-sm"
                      : "text-white/90 hover:bg-white/10 hover:text-white"
                  }
                `}
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center space-x-3">
                      {item.icon}
                      <span className="font-medium">{item.label}</span>
                    </div>
                    {isActive && <ChevronRight className="h-4 w-4" />}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Separador */}
          <div className="my-6 border-t border-white/10"></div>

          {/* Enlace a sitio público */}
          <a
            href="/"
            className="flex items-center space-x-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Home className="h-5 w-5" />
            <span className="font-medium">Volver al sitio</span>
          </a>
        </nav>

        {/* Footer del sidebar */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center">
                <span className="font-semibold">A</span>
              </div>
              <div>
                <p className="text-sm font-medium">{getUser?.nombre || 'Administrador'}</p>
                <p className="text-xs text-white/70">{getUser?.email || 'admin@biblionet.com'}</p>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="font-medium">Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div
        className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-[#e39186] to-[#d67d71]
        text-white shadow-xl transform transition-transform duration-300 ease-in-out
        lg:hidden
        ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">BiblioNet</h1>
              <p className="text-xs text-white/70">Admin Panel</p>
            </div>
          </div>
          <button
            onClick={toggleMobileMenu}
            className="p-1 rounded-md text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => `
                  flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200
                  ${
                    isActive
                      ? "bg-white text-[#e39186] shadow-sm"
                      : "text-white/90 hover:bg-white/10 hover:text-white"
                  }
                `}
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center space-x-3">
                      {item.icon}
                      <span className="font-medium">{item.label}</span>
                    </div>
                    {isActive && <ChevronRight className="h-4 w-4" />}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="my-6 border-t border-white/10"></div>

          <a
            href="/"
            className="flex items-center space-x-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Home className="h-5 w-5" />
            <span className="font-medium">Volver al sitio</span>
          </a>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center">
                <span className="font-semibold">A</span>
              </div>
              <div>
                <p className="text-sm font-medium">{getUser?.nombre || 'Administrador'}</p>
                <p className="text-xs text-white/70">{getUser?.email || 'admin@biblionet.com'}</p>
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              handleLogout();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="font-medium">Cerrar sesión</span>
          </button>
        </div>
      </div>

      {/* Main content container */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                onClick={toggleSidebar}
                className="hidden lg:flex items-center justify-center h-10 w-10 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="ml-4 lg:ml-0">
                <h1 className="text-lg font-semibold text-gray-900">
                  {getPageTitle()}
                </h1>
                <div className="flex items-center mt-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#e39186] mr-2"></div>
                  <p className="text-xs text-gray-500">
                    Panel de Administración •{" "}
                    {new Date().toLocaleDateString("es-ES", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notificaciones */}
              <button className="relative p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors">
                <div className="h-2 w-2 rounded-full bg-red-500 absolute top-2 right-2"></div>
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </button>

              {/* Perfil rápido */}
              <div className="hidden sm:flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {getUser?.nombre || 'Administrador'}
                  </p>
                  <p className="text-xs text-gray-500">{getUser?.email || 'admin@biblionet.com'}</p>
                </div>
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#e39186] to-[#d67d71] flex items-center justify-center">
                  <span className="text-white font-semibold">A</span>
                </div>
              </div>

              {/* Botón de logout en mobile */}
              <button
                onClick={handleLogout}
                className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumbs */}
            <div className="mb-6 flex items-center text-sm text-gray-600">
              <NavLink to="/admin" className="hover:text-[#e39186]">
                Dashboard
              </NavLink>
              {location.pathname !== "/admin" && (
                <>
                  <ChevronRight className="h-4 w-4 mx-2" />
                  <span className="text-gray-900">{getPageTitle()}</span>
                </>
              )}
            </div>

            {/* Contenido de la página */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <Outlet />
            </div>

            {/* Footer del admin */}
            <footer className="mt-8 py-6 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-sm text-gray-600">
                <div>
                  <p className="font-medium">
                    © {new Date().getFullYear()} BiblioNet Admin Panel
                  </p>
                  <p className="mt-1">
                    v1.0.0 • Sistema de gestión de biblioteca digital
                  </p>
                </div>
                <div className="mt-4 sm:mt-0">
                  <p className="text-xs text-gray-500">
                    Última actualización:{" "}
                    {new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Botón flotante para móvil */}
      <button
        onClick={toggleMobileMenu}
        className="lg:hidden fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-gradient-to-r from-[#e39186] to-[#d67d71] text-white shadow-lg flex items-center justify-center hover:shadow-xl transition-all"
      >
        <Menu className="h-6 w-6" />
      </button>
    </div>
  );
};

export default AdminLayout;