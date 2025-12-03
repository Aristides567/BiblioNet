import { useState, useEffect } from "react";
import { Mail, Lock, User, Phone, MapPin, Eye, EyeOff, BookOpen, CheckCircle, XCircle } from "lucide-react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const Register = ({ onRegisterSuccess }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    confirmPassword: "",
    telefono: "",
    direccion: "",
  });
  
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [serverMessage, setServerMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const navigate = useNavigate();

  // Redirigir si ya está logueado
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/");
    }
  }, [navigate]);

  // Calcular fuerza de la contraseña
  useEffect(() => {
    if (!formData.password) {
      setPasswordStrength(0);
      return;
    }

    let strength = 0;
    if (formData.password.length >= 6) strength += 1;
    if (/[A-Z]/.test(formData.password)) strength += 1;
    if (/[0-9]/.test(formData.password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(formData.password)) strength += 1;
    
    setPasswordStrength(strength);
  }, [formData.password]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Limpiar errores al escribir
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    setServerError("");
    setServerMessage("");
  };

  const validate = () => {
    const newErrors = {};
    
    // Validaciones
    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    } else if (formData.nombre.length < 2) {
      newErrors.nombre = "El nombre debe tener al menos 2 caracteres";
    }

    if (!formData.email.trim()) {
      newErrors.email = "El correo es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "El correo no es válido";
    }

    if (!formData.password) {
      newErrors.password = "La contraseña es obligatoria";
    } else if (formData.password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden";
    }

    if (!formData.telefono.trim()) {
      newErrors.telefono = "El teléfono es obligatorio";
    } else if (!/^\d{8}$/.test(formData.telefono)) {
      newErrors.telefono = "El teléfono debe tener 8 dígitos";
    }

    if (!formData.direccion.trim()) {
      newErrors.direccion = "La dirección es obligatoria";
    } else if (formData.direccion.length < 5) {
      newErrors.direccion = "La dirección debe tener al menos 5 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength === 0) return "Muy débil";
    if (passwordStrength === 1) return "Débil";
    if (passwordStrength === 2) return "Moderada";
    if (passwordStrength === 3) return "Buena";
    return "Excelente";
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 1) return "bg-red-500";
    if (passwordStrength === 2) return "bg-yellow-500";
    if (passwordStrength === 3) return "bg-blue-500";
    return "bg-green-500";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setServerError("");
    setServerMessage("");

    if (!validate()) return;

    try {
      setLoading(true);
      
      // Preparar datos para enviar (excluir confirmPassword)
      const { confirmPassword, ...dataToSend } = formData;
      
      const { data } = await axios.post(
        "http://localhost:3000/api/users/register",
        dataToSend
      );

      if (!data?.success) {
        setServerError(data?.message || "Error al registrarse");
        return;
      }

      setServerMessage(data.message || "¡Registro exitoso! Redirigiendo...");
      
      // Auto-redirección después de 2 segundos
      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess();
        }
        navigate("/login");
      }, 2000);

    } catch (error) {
      console.error("Error de registro:", error);
      
      if (error.response?.status === 400) {
        setServerError(error.response.data?.message || "Error en los datos enviados");
      } else if (error.response?.status === 409) {
        setServerError("El correo electrónico ya está registrado");
      } else {
        setServerError("Error al conectar con el servidor. Intenta nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9F3F0] to-[#F0E8E5] flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-4xl">
          {/* Card principal */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
            {/* Panel izquierdo - Información */}
            <div className="md:w-2/5 bg-gradient-to-br from-[#e39186] to-[#d67d71] p-8 text-white">
              <div className="h-full flex flex-col justify-center">
                <div className="flex justify-center mb-6">
                  <div className="bg-white/20 p-4 rounded-full">
                    <BookOpen className="h-12 w-12" />
                  </div>
                </div>
                
                <h1 className="text-3xl font-bold text-center mb-4">BiblioNet</h1>
                <p className="text-center text-white/90 mb-8">Tu biblioteca digital</p>
                
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold">Acceso ilimitado</h3>
                      <p className="text-sm text-white/80">A miles de documentos y libros</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold">Favoritos personalizados</h3>
                      <p className="text-sm text-white/80">Guarda tus documentos favoritos</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold">Recomendaciones</h3>
                      <p className="text-sm text-white/80">Basadas en tus intereses</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 pt-6 border-t border-white/20">
                  <p className="text-sm text-center">
                    ¿Ya tienes una cuenta?{" "}
                    <Link to="/login" className="font-semibold hover:underline">
                      Inicia sesión aquí
                    </Link>
                  </p>
                </div>
              </div>
            </div>

            {/* Panel derecho - Formulario */}
            <div className="md:w-3/5 p-8 md:p-10">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Crear nueva cuenta</h2>
                <p className="text-gray-600 mt-2">Completa el formulario para registrarte</p>
              </div>

              {/* Mensajes del servidor */}
              {serverError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
                  <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-red-800">{serverError}</p>
                  </div>
                </div>
              )}

              {serverMessage && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-green-800">{serverMessage}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Grid de 2 columnas para desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Nombre */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre completo *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        name="nombre"
                        value={formData.nombre}
                        onChange={handleChange}
                        className={`block w-full pl-10 pr-3 py-3 rounded-lg border ${
                          errors.nombre 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500" 
                            : "border-gray-300 focus:border-[#e39186] focus:ring-[#e39186]"
                        } focus:ring-2 focus:ring-opacity-20 focus:outline-none transition-colors`}
                        placeholder="Juan Pérez"
                        disabled={loading}
                      />
                    </div>
                    {errors.nombre && (
                      <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Correo electrónico *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`block w-full pl-10 pr-3 py-3 rounded-lg border ${
                          errors.email 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500" 
                            : "border-gray-300 focus:border-[#e39186] focus:ring-[#e39186]"
                        } focus:ring-2 focus:ring-opacity-20 focus:outline-none transition-colors`}
                        placeholder="ejemplo@correo.com"
                        disabled={loading}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                    )}
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Teléfono *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="tel"
                        name="telefono"
                        value={formData.telefono}
                        onChange={handleChange}
                        className={`block w-full pl-10 pr-3 py-3 rounded-lg border ${
                          errors.telefono 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500" 
                            : "border-gray-300 focus:border-[#e39186] focus:ring-[#e39186]"
                        } focus:ring-2 focus:ring-opacity-20 focus:outline-none transition-colors`}
                        placeholder="12345678"
                        disabled={loading}
                      />
                    </div>
                    {errors.telefono && (
                      <p className="mt-1 text-sm text-red-600">{errors.telefono}</p>
                    )}
                  </div>

                  {/* Dirección */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dirección *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        name="direccion"
                        value={formData.direccion}
                        onChange={handleChange}
                        className={`block w-full pl-10 pr-3 py-3 rounded-lg border ${
                          errors.direccion 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500" 
                            : "border-gray-300 focus:border-[#e39186] focus:ring-[#e39186]"
                        } focus:ring-2 focus:ring-opacity-20 focus:outline-none transition-colors`}
                        placeholder="Ciudad, Colonia, Calle"
                        disabled={loading}
                      />
                    </div>
                    {errors.direccion && (
                      <p className="mt-1 text-sm text-red-600">{errors.direccion}</p>
                    )}
                  </div>
                </div>

                {/* Contraseña y confirmación */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Contraseña */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contraseña *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className={`block w-full pl-10 pr-10 py-3 rounded-lg border ${
                          errors.password 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500" 
                            : "border-gray-300 focus:border-[#e39186] focus:ring-[#e39186]"
                        } focus:ring-2 focus:ring-opacity-20 focus:outline-none transition-colors`}
                        placeholder="••••••••"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    
                    {/* Indicador de fuerza de contraseña */}
                    {formData.password && (
                      <div className="mt-2">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-gray-600">Fortaleza:</span>
                          <span className={`text-xs font-medium ${
                            passwordStrength <= 1 ? "text-red-600" :
                            passwordStrength === 2 ? "text-yellow-600" :
                            passwordStrength === 3 ? "text-blue-600" : "text-green-600"
                          }`}>
                            {getPasswordStrengthText()}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${getPasswordStrengthColor()} transition-all duration-300`}
                            style={{ width: `${passwordStrength * 25}%` }}
                          />
                        </div>
                        <div className="mt-1 text-xs text-gray-500 space-y-1">
                          <p className="flex items-center">
                            <span className="mr-1">•</span>
                            Mínimo 6 caracteres
                          </p>
                          <p className="flex items-center">
                            <span className="mr-1">•</span>
                            Incluye mayúsculas y números
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                    )}
                  </div>

                  {/* Confirmar contraseña */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Confirmar contraseña *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={`block w-full pl-10 pr-10 py-3 rounded-lg border ${
                          errors.confirmPassword 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500" 
                            : "border-gray-300 focus:border-[#e39186] focus:ring-[#e39186]"
                        } focus:ring-2 focus:ring-opacity-20 focus:outline-none transition-colors`}
                        placeholder="••••••••"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    
                    {/* Indicador de coincidencia */}
                    {formData.confirmPassword && (
                      <div className="mt-2">
                        <div className="flex items-center">
                          {formData.password === formData.confirmPassword ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                              <span className="text-xs text-green-600">Las contraseñas coinciden</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-red-500 mr-1" />
                              <span className="text-xs text-red-600">Las contraseñas no coinciden</span>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                    )}
                  </div>
                </div>

                {/* Checkbox de términos */}
                <div className="flex items-start">
                  <input
                    id="terms"
                    type="checkbox"
                    required
                    className="h-4 w-4 mt-1 text-[#e39186] focus:ring-[#e39186] border-gray-300 rounded"
                  />
                  <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                    Acepto los{" "}
                    <Link to="/terms" className="text-[#e39186] hover:underline font-medium">
                      Términos de servicio
                    </Link>{" "}
                    y la{" "}
                    <Link to="/privacy" className="text-[#e39186] hover:underline font-medium">
                      Política de privacidad
                    </Link>
                  </label>
                </div>

                {/* Botón de registro */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#e39186] to-[#d67d71] hover:from-[#d67d71] hover:to-[#c9695c] text-white font-semibold py-3.5 px-4 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#e39186] focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Creando cuenta...
                    </>
                  ) : (
                    "Crear cuenta"
                  )}
                </button>
              </form>

              {/* Enlace a login */}
              <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                <p className="text-sm text-gray-600">
                  ¿Ya tienes una cuenta?{" "}
                  <Link to="/login" className="font-semibold text-[#e39186] hover:underline">
                    Inicia sesión aquí
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              ¿Necesitas ayuda con el registro?{" "}
              <Link to="/contact" className="text-[#e39186] font-medium hover:underline">
                Contáctanos
              </Link>
            </p>
            <p className="mt-2 text-xs text-gray-500">
              © {new Date().getFullYear()} BiblioNet. Tu biblioteca digital.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;