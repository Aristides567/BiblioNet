import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminLayout from "./layouts/AdminLayout";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminAuthorsPage from "./pages/admin/AdminAuthorsPage";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage";
import AdminDocumentsPage from "./pages/admin/AdminDocumentsPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminAssociateDocumentsPage from "./pages/admin/AdminAssociateDocumentsPage";

const RequireAuth = ({ children }) => {
  const token = localStorage.getItem("token");
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  const handleLoginSuccess = (data) => {
    if (data?.token) {
      localStorage.setItem("token", data.token);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }
      setIsAuthenticated(true);
      navigate("/admin");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    navigate("/login");
  };

  return (
    <Routes>  
      <Route
        path="/login"
        element={isAuthenticated ? 
          <Navigate to="/admin" replace /> : 
          <Login onLoginSuccess={handleLoginSuccess} />
        }
      />
      
      <Route 
        path="/register" 
        element={isAuthenticated ? 
          <Navigate to="/admin" replace /> : 
          <Register />
        } 
      />

      <Route
        path="/admin"
        element={
          <RequireAuth>
            <AdminLayout onLogout={handleLogout} />
          </RequireAuth>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="documents" element={<AdminDocumentsPage />} />
        <Route path="authors" element={<AdminAuthorsPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="associate-documents" element={<AdminAssociateDocumentsPage />} />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? "/admin" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;