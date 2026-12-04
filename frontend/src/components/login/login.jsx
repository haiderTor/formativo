import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function LandingPage() {
  const navigate = useNavigate();

  // Modales
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Estado Login
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [loginError, setLoginError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Estado Registro
  const [nombre, setNombre] = useState("");
  const [usuario, setUsuario] = useState("");
  const [correoRegistro, setCorreoRegistro] = useState("");
  const [contrasenaRegistro, setContrasenaRegistro] = useState("");
  const [verificacion, setVerificacion] = useState("");
  const [registerFeedback, setRegisterFeedback] = useState(null); // { type: 'error' | 'success', message: string }
  const [registerLoading, setRegisterLoading] = useState(false);

  // Estado Contacto
  const [contactoNombre, setContactoNombre] = useState("");
  const [contactoCorreo, setContactoCorreo] = useState("");
  const [contactoMensaje, setContactoMensaje] = useState("");
  const [contactoEnviado, setContactoEnviado] = useState(false);

  // Cerrar modales con Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowLoginModal(false);
        setShowRegisterModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openLogin = () => {
    setLoginError(null);
    setShowRegisterModal(false);
    setShowLoginModal(true);
  };

  const openRegister = () => {
    setRegisterFeedback(null);
    setShowLoginModal(false);
    setShowRegisterModal(true);
  };

  const resetRegisterForm = () => {
    setNombre("");
    setUsuario("");
    setCorreoRegistro("");
    setContrasenaRegistro("");
    setVerificacion("");
  };

  // 🔹 Login con generación y almacenamiento de token
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, contrasena }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Credenciales inválidas");
      }

      localStorage.setItem("token", data.token);
      setShowLoginModal(false);
      navigate("/app");
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  // 🔹 Registro de usuario
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterFeedback(null);

    if (contrasenaRegistro !== verificacion) {
      setRegisterFeedback({
        type: "error",
        message: "Las contraseñas no coinciden.",
      });
      return;
    }

    setRegisterLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/usuario`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          nombre_usuario: usuario,
          correo: correoRegistro,
          contrasena: contrasenaRegistro,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Error en el registro");
      }

      resetRegisterForm();
      setRegisterFeedback({
        type: "success",
        message: "Usuario registrado correctamente. Ya puedes iniciar sesión.",
      });
    } catch (err) {
      setRegisterFeedback({
        type: "error",
        message: err.message,
      });
    } finally {
      setRegisterLoading(false);
    }
  };

  // 🔹 Envío de formulario de contacto
  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactoEnviado(true);
    setContactoNombre("");
    setContactoCorreo("");
    setContactoMensaje("");
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Navbar superior estilo referencia */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#inicio" className="flex items-center gap-2.5 font-semibold text-lg tracking-tight">
            <span className="h-5 w-5 rounded-full bg-gradient-to-tr from-orange-500 via-pink-500 to-cyan-400 inline-block" />
            <span>TuMarca</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a href="#informacion" className="hover:text-white transition">
              Información
            </a>
            <a href="#servicios" className="hover:text-white transition">
              Servicios
            </a>
            <a href="#contacto" className="hover:text-white transition">
              Contacto
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openLogin}
              className="px-4 py-2 text-sm rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={openRegister}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-white text-black hover:bg-zinc-200 transition cursor-pointer"
            >
              Empieza gratis
            </button>
          </div>
        </div>
      </header>

      {/* Hero principal */}
      <main id="inicio" className="flex-1">
        <section className="max-w-5xl mx-auto px-6 pt-20 pb-24 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-zinc-800 bg-zinc-900/80 text-xs text-zinc-300 mb-8">
            <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-white font-medium">
              Nuevo
            </span>
            <span>Todo lo que necesitas en un solo lugar →</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.1] max-w-4xl">
            Gestiona tu cuenta y{" "}
            <span className="underline decoration-zinc-500 underline-offset-8">
              tus servicios
            </span>{" "}
            <span className="text-zinc-400">desde</span>{" "}
            <span className="underline decoration-orange-500 underline-offset-8">
              cualquier lugar
            </span>
          </h1>

          <p className="mt-6 text-zinc-400 text-base sm:text-lg max-w-2xl">
            Accede fácilmente a tus herramientas, administra tu perfil y mantente
            conectado con soporte directo desde una plataforma rápida y segura.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={openLogin}
              className="px-6 py-3 rounded-lg bg-white text-black font-medium text-sm hover:bg-zinc-200 transition cursor-pointer"
            >
              Iniciar sesión
            </button>
            <a
              href="#contacto"
              className="px-6 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 font-medium text-sm hover:bg-zinc-800 transition"
            >
              Hablar con contacto
            </a>
          </div>
        </section>

        {/* Sección de Información */}
        <section id="informacion" className="border-t border-white/10 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs uppercase tracking-widest text-orange-400 mb-2">
                Información
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Diseñado para centralizar tu operación
              </h2>
              <p className="mt-3 text-zinc-400">
                Conoce cómo funciona la plataforma antes de ingresar con tu cuenta.
              </p>
            </div>

            <div id="servicios" className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
                <h3 className="text-lg font-semibold mb-2">Acceso centralizado</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Inicia sesión con tu correo y contraseña para acceder de forma
                  directa a tu espacio de trabajo protegido.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
                <h3 className="text-lg font-semibold mb-2">Gestión ágil</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Crea tu cuenta en segundos, administra tu usuario y mantén tus
                  datos actualizados sin complicaciones.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
                <h3 className="text-lg font-semibold mb-2">Atención directa</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Resuelve dudas, solicita soporte o comunícate con nuestro equipo
                  directamente desde la sección de contacto.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Sección de Contacto */}
        <section id="contacto" className="border-t border-white/10 py-20 bg-zinc-950/60">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <p className="text-xs uppercase tracking-widest text-orange-400 mb-2">
                Contacto
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                ¿Tienes preguntas o necesitas ayuda?
              </h2>
              <p className="text-zinc-400 mb-8">
                Escríbenos un mensaje o contáctanos a través de nuestros canales
                directos.
              </p>

              <div className="space-y-4 text-sm">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <span className="text-zinc-400 block">Correo electrónico</span>
                  <span className="font-medium text-white">soporte@tumarca.com</span>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <span className="text-zinc-400 block">Horario de atención</span>
                  <span className="font-medium text-white">Lunes a viernes · 8:00 AM – 6:00 PM</span>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <span className="text-zinc-400 block">Ubicación</span>
                  <span className="font-medium text-white">Boyacá, Colombia</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8 space-y-4"
            >
              <h3 className="text-xl font-semibold mb-2">Envíanos un mensaje</h3>

              <div>
                <label htmlFor="contactoNombre" className="block text-sm text-zinc-300 mb-1">
                  Nombre
                </label>
                <input
                  id="contactoNombre"
                  type="text"
                  value={contactoNombre}
                  onChange={(e) => setContactoNombre(e.target.value)}
                  placeholder="Tu nombre"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label htmlFor="contactoCorreo" className="block text-sm text-zinc-300 mb-1">
                  Correo electrónico
                </label>
                <input
                  id="contactoCorreo"
                  type="email"
                  value={contactoCorreo}
                  onChange={(e) => setContactoCorreo(e.target.value)}
                  placeholder="tu@correo.com"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label htmlFor="contactoMensaje" className="block text-sm text-zinc-300 mb-1">
                  Mensaje
                </label>
                <textarea
                  id="contactoMensaje"
                  rows={4}
                  value={contactoMensaje}
                  onChange={(e) => setContactoMensaje(e.target.value)}
                  placeholder="¿En qué podemos ayudarte?"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                />
              </div>

              {contactoEnviado && (
                <p className="text-sm text-emerald-400">
                  Mensaje enviado correctamente. Nos pondremos en contacto pronto.
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-white text-black font-medium text-sm hover:bg-zinc-200 transition cursor-pointer"
              >
                Enviar mensaje
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} TuMarca. Todos los derechos reservados.
      </footer>

      {/* 🔹 MODAL DE LOGIN */}
      {showLoginModal && (
        <div
          onClick={() => setShowLoginModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              aria-label="Cerrar modal de inicio de sesión"
              className="absolute top-4 right-4 text-zinc-400 hover:text-white text-lg leading-none cursor-pointer"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold text-center text-white mb-2">
              Bienvenido 👋
            </h2>
            <p className="text-center text-sm text-zinc-400 mb-6">
              Ingresa tus credenciales para continuar
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="correo" className="block text-sm font-medium text-zinc-300 mb-1">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  id="correo"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-800 rounded-lg bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition"
                  placeholder="ejemplo@gmail.com"
                  required
                />
              </div>

              <div>
                <label htmlFor="contrasena" className="block text-sm font-medium text-zinc-300 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  id="contrasena"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-800 rounded-lg bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition"
                  placeholder="••••••••"
                  required
                />
              </div>

              {loginError && (
                <p className="text-red-400 text-sm text-center">{loginError}</p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-white text-black py-2.5 px-4 rounded-lg font-medium text-sm hover:bg-zinc-200 disabled:opacity-50 transition cursor-pointer"
              >
                {loginLoading ? "Entrando..." : "Entrar"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-400">
              ¿No tienes cuenta?{" "}
              <button
                type="button"
                onClick={openRegister}
                className="text-white font-medium underline underline-offset-4 hover:text-zinc-200 cursor-pointer"
              >
                Regístrate
              </button>
            </p>
          </div>
        </div>
      )}

      {/* 🔹 MODAL DE REGISTRO */}
      {showRegisterModal && (
        <div
          onClick={() => setShowRegisterModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowRegisterModal(false)}
              aria-label="Cerrar modal de registro"
              className="absolute top-4 right-4 text-zinc-400 hover:text-white text-lg leading-none cursor-pointer"
            >
              ✕
            </button>

            <h3 className="text-2xl font-bold mb-5 text-center text-white">
              Crear cuenta
            </h3>

            <form onSubmit={handleRegister} className="space-y-3.5">
              <input
                type="text"
                placeholder="Nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-800 rounded-lg bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                required
              />
              <input
                type="text"
                placeholder="Usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-800 rounded-lg bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                required
              />
              <input
                type="email"
                placeholder="Correo electrónico"
                value={correoRegistro}
                onChange={(e) => setCorreoRegistro(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-800 rounded-lg bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                required
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={contrasenaRegistro}
                onChange={(e) => setContrasenaRegistro(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-800 rounded-lg bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                required
              />
              <input
                type="password"
                placeholder="Verificación de contraseña"
                value={verificacion}
                onChange={(e) => setVerificacion(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-800 rounded-lg bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                required
              />

              {registerFeedback && (
                <p
                  className={`text-sm text-center ${
                    registerFeedback.type === "error"
                      ? "text-red-400"
                      : "text-emerald-400"
                  }`}
                >
                  {registerFeedback.message}
                </p>
              )}

              <div className="flex flex-col sm:flex-row justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 border border-zinc-800 bg-zinc-900 text-zinc-300 rounded-lg text-sm hover:bg-zinc-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={registerLoading}
                  className="w-full sm:w-auto px-5 py-2.5 bg-white text-black font-medium rounded-lg text-sm hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
                >
                  {registerLoading ? "Registrando..." : "Registrarse"}
                </button>
              </div>
            </form>

            <p className="mt-5 text-center text-sm text-zinc-400">
              ¿Ya tienes cuenta?{" "}
              <button
                type="button"
                onClick={openLogin}
                className="text-white font-medium underline underline-offset-4 hover:text-zinc-200 cursor-pointer"
              >
                Inicia sesión
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}