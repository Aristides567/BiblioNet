"use client";

import { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogPanel,
  Disclosure,
  DisclosureButton,
  DisclosurePanel
} from "@headlessui/react";
import {
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  BookOpenIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  BookmarkIcon,
  HeartIcon
} from "@heroicons/react/24/outline";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { Link, useNavigate, useLocation } from "react-router-dom";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState("");
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Verificar si el usuario está logueado
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    
    if (token && userData) {
      setIsLoggedIn(true);
      try {
        const user = JSON.parse(userData);
        setUserType(user.tipo || "");
        setUserName(user.nombre || "Usuario");
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setUserType("");
    setUserName("");
    navigate("/login");
  };

  const navigation = [
    { name: "Inicio", href: "/", icon: HomeIcon },
    { name: "Documentos", href: "/documents", icon: BookOpenIcon },
    { name: "Autores", href: "/authors", icon: UserGroupIcon },
    { name: "Categorías", href: "/categories", icon: BookmarkIcon },
  ];

  const userMenu = [
    { name: "Mi Perfil", href: "/profile", icon: UserCircleIcon },
    { name: "Mis Favoritos", href: "/favorites", icon: HeartIcon },
    ...(userType === "admin" ? [
      { name: "Panel Admin", href: "/admin", icon: BookOpenIcon }
    ] : []),
  ];

  return (
    <header className="bg-gradient-to-r from-blue-900 to-blue-700 shadow-lg">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo y nombre */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
                <BookOpenIcon className="h-6 w-6 text-blue-700" />
              </div>
              <div className="hidden sm:block">
                <span className="text-xl font-bold text-white">BiblioNet</span>
                <span className="block text-xs text-blue-200">Tu biblioteca digital</span>
              </div>
            </Link>
          </div>

          {/* Navegación desktop */}
          <div className="hidden md:flex md:items-center md:space-x-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-1 ${
                  location.pathname === item.href
                    ? "bg-blue-800 text-white"
                    : "text-blue-100 hover:bg-blue-800 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            ))}

            {/* Barra de búsqueda */}
            <div className="relative ml-4">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="search"
                className="block w-56 rounded-md border-0 bg-white/10 py-1.5 pl-10 pr-3 text-white placeholder:text-blue-200 focus:bg-white focus:text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
                placeholder="Buscar documentos..."
              />
            </div>
          </div>

          {/* Menú de usuario */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            {isLoggedIn ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 rounded-md bg-blue-800 px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors">
                  <UserCircleIcon className="h-5 w-5" />
                  <span className="hidden lg:inline">{userName}</span>
                  <ChevronDownIcon className="h-4 w-4" />
                </button>
                
                <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  {userMenu.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  ))}
                  <div className="border-t border-gray-100">
                    <button
                      onClick={handleLogout}
                      className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <ArrowRightOnRectangleIcon className="h-4 w-4" />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="rounded-md bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 transition-colors"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="rounded-md border border-white px-4 py-2 text-sm font-medium text-white hover:bg-white hover:text-blue-700 transition-colors"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>

          {/* Botón menú móvil */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-2 text-blue-100 hover:bg-blue-800 hover:text-white"
            >
              <span className="sr-only">Abrir menú</span>
              <Bars3Icon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </nav>

      {/* Menú móvil */}
      <Dialog
        open={mobileMenuOpen}
        onClose={setMobileMenuOpen}
        className="md:hidden"
      >
        <div className="fixed inset-0 z-50" />
        <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-gradient-to-b from-blue-900 to-blue-800 p-6 sm:max-w-sm">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2" onClick={() => setMobileMenuOpen(false)}>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                <BookOpenIcon className="h-5 w-5 text-blue-700" />
              </div>
              <span className="text-lg font-bold text-white">BiblioNet</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md p-2 text-blue-100 hover:bg-blue-800 hover:text-white"
            >
              <span className="sr-only">Cerrar menú</span>
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="mt-6 flow-root">
            <div className="-my-6 divide-y divide-blue-700">
              <div className="space-y-2 py-6">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`-mx-3 flex items-center space-x-2 rounded-lg px-3 py-2 text-base font-medium ${
                      location.pathname === item.href
                        ? "bg-blue-800 text-white"
                        : "text-blue-100 hover:bg-blue-800 hover:text-white"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                ))}
              </div>

              <div className="py-6">
                {isLoggedIn ? (
                  <>
                    <div className="mb-4 rounded-lg bg-blue-800 p-3">
                      <div className="flex items-center space-x-2">
                        <UserCircleIcon className="h-6 w-6 text-white" />
                        <div>
                          <p className="font-medium text-white">{userName}</p>
                          <p className="text-xs text-blue-200">{userType === "admin" ? "Administrador" : "Usuario"}</p>
                        </div>
                      </div>
                    </div>
                    
                    {userMenu.map((item) => (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="-mx-3 flex items-center space-x-2 rounded-lg px-3 py-2 text-base font-medium text-blue-100 hover:bg-blue-800 hover:text-white"
                      >
                        <item.icon className="h-5 w-5" />
                        <span>{item.name}</span>
                      </Link>
                    ))}
                    
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="-mx-3 mt-2 flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-base font-medium text-red-400 hover:bg-blue-800 hover:text-red-300"
                    >
                      <ArrowRightOnRectangleIcon className="h-5 w-5" />
                      <span>Cerrar Sesión</span>
                    </button>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full rounded-md bg-white px-4 py-2 text-center text-base font-medium text-blue-700 hover:bg-blue-50"
                    >
                      Iniciar Sesión
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full rounded-md border border-white px-4 py-2 text-center text-base font-medium text-white hover:bg-white hover:text-blue-700"
                    >
                      Registrarse
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </DialogPanel>
      </Dialog>
    </header>
  );
};

export default Header;