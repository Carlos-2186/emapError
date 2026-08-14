import { useState, useEffect } from "react"

// ─── Constantes ───────────────────────────────────────────────────────────────

const PLAZO_MS = 5 * 60 * 1000 // 5 minutos en ms

const OFICINAS = [
  "shi cojudo??",
  "lentes aldo",
  "Gerencia General",
  "Recursos Humanos",
  "Finanzas",
  "Operaciones",
  "Logística y Abastecimiento",
  "Contabilidad",
  "Jurídico",
  "Tecnología e Innovación",
  "Aseo Urbano",
  "Medio Ambiente",
]

const CATEGORIAS = [
  "Suministros",
  "Equipamiento",
  "Servicios Generales",
  "Mantenimiento",
  "Informática",
  "Vehículos",
  "Capacitación",
  "Otros",
]

// ─── Usuarios ─────────────────────────────────────────────────────────────────

interface Usuario {
  id: string
  nombre: string
  cargo: string
  oficina: string
  rol: "admin" | "usuario"
  iniciales: string
  clave: string
  avatar: string
}

const USUARIOS: Usuario[] = [
  {
    id: "u1",
    nombre: "Jhonatan Candy",
    cargo: "Sistemas",
    oficina: "Aseo Urbano",
    rol: "usuario",
    iniciales: "MG",
    clave: "1234",
    avatar: "#3d7535",
  },
  {
    id: "u2",
    nombre: "Aldo Bracamonte",
    cargo: "Analista de Logística",
    oficina: "Logística y Abastecimiento",
    rol: "usuario",
    iniciales: "AT",
    clave: "1234",
    avatar: "#4a7c59",
  },
  {
    id: "u4",
    nombre: "Roberto Ereño",
    cargo: "Técnico de Mantenimiento",
    oficina: "Medio Ambiente",
    rol: "usuario",
    iniciales: "RS",
    clave: "1234",
    avatar: "#1a3a1e",
  },
  {
    id: "adm",
    nombre: "Gerencia General",
    cargo: "Administrador del Sistema",
    oficina: "Gerencia General",
    rol: "admin",
    iniciales: "AD",
    clave: "admin123",
    avatar: "#c97d10",
  },
]

// ─── Types ────────────────────────────────────────────────────────────────────

type Estado = "Pendiente" | "En Proceso" | "Sin Presupuesto" | "Aprobado" | "Completado" | "Derivado" | "Vencido"

interface RequisitoDistribuidor {
  id: string
  descripcion: string
  recibido: boolean
  fechaRecepcion?: string
}

interface DerivacionRuta {
  id: string
  oficina: string
  responsable: string
  fechaRecepcion: string
  fechaLimite: string
  fechaDerivacion?: string
  estado: "Activo" | "Derivado" | "Completado" | "Vencido"
  observaciones?: string
}

interface Solicitud {
  id: string
  numero: number // auto-incremental único
  tipo: "Bien" | "Servicio"
  descripcion: string
  solicitante: string
  usuarioId: string
  oficinaOrigen: string
  fechaCreacion: string
  prioridad: "Alta" | "Media" | "Baja"
  estado: Estado
  hojaRuta: DerivacionRuta[]
  categoria: string
  motivoRechazo?: string
  distribuidor?: string
  requisitos?: RequisitoDistribuidor[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function addPlazo(date: Date): Date {
  return new Date(date.getTime() + PLAZO_MS)
}

function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

function msRestantes(fechaLimite: string): number {
  return Math.max(0, new Date(fechaLimite).getTime() - Date.now())
}

function pctTiempo(fechaRecepcion: string, fechaLimite: string): number {
  const total =
    new Date(fechaLimite).getTime() - new Date(fechaRecepcion).getTime()
  const elapsed = Date.now() - new Date(fechaRecepcion).getTime()
  return Math.min(100, Math.max(0, (elapsed / total) * 100))
}

function formatMs(ms: number): string {
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

function genId(): string {
  return Math.random().toString(36).slice(2, 9).toUpperCase()
}

const colorEstado: Record<Estado, string> = {
  Pendiente: "bg-blue-100 text-blue-800",
  "En Proceso": "bg-amber-100 text-amber-800",
  "Sin Presupuesto": "bg-orange-100 text-orange-800",
  Aprobado: "bg-green-100 text-green-800",
  Completado: "bg-emerald-100 text-emerald-800",
  Derivado: "bg-purple-100 text-purple-800",
  Vencido: "bg-red-100 text-red-800",
}

const colorPrioridad: Record<string, string> = {
  Alta: "#b91c1c",
  Media: "#c97d10",
  Baja: "#2d5a27",
}

// ─── Datos iniciales ──────────────────────────────────────────────────────────

const hace3m = new Date(Date.now() - 3 * 60 * 1000).toISOString()
const hace10m = new Date(Date.now() - 10 * 60 * 1000).toISOString()

const SOLICITUDES_INIT: Solicitud[] = [
  {
    id: "s1",
    numero: 1001,
    tipo: "Bien",
    descripcion: "Escobas industriales y mopas para sector norte",
    solicitante: "María González",
    usuarioId: "u1",
    oficinaOrigen: "Aseo Urbano",
    fechaCreacion: hace3m,
    prioridad: "Alta",
    estado: "En Proceso",
    categoria: "Suministros",
    hojaRuta: [
      {
        id: "r1a",
        oficina: "Aseo Urbano",
        responsable: "María González",
        fechaRecepcion: hace3m,
        fechaLimite: hace3m,
        fechaDerivacion: hace3m,
        estado: "Derivado",
        observaciones: "Derivado automáticamente a Gerencia General",
      },
      {
        id: "r1b",
        oficina: "Gerencia General",
        responsable: "Pendiente asignación",
        fechaRecepcion: hace3m,
        fechaLimite: addPlazo(new Date(hace3m)).toISOString(),
        estado: "Activo",
        observaciones:
          "Recibido desde Aseo Urbano. Pendiente de revisión y derivación.",
      },
    ],
  },
  {
    id: "s2",
    numero: 1002,
    tipo: "Servicio",
    descripcion: "Mantención preventiva de vehículos recolectores",
    solicitante: "Carlos Mendoza",
    usuarioId: "u2",
    oficinaOrigen: "Operaciones",
    fechaCreacion: hace10m,
    prioridad: "Media",
    estado: "Derivado",
    categoria: "Vehículos",
    hojaRuta: [
      {
        id: "r2a",
        oficina: "Operaciones",
        responsable: "Carlos Mendoza",
        fechaRecepcion: hace10m,
        fechaLimite: hace10m,
        fechaDerivacion: hace10m,
        estado: "Derivado",
        observaciones: "Derivado automáticamente a Gerencia General",
      },
      {
        id: "r2b",
        oficina: "Gerencia General",
        responsable: "Admin EMAP",
        fechaRecepcion: hace10m,
        fechaLimite: addPlazo(new Date(hace10m)).toISOString(),
        fechaDerivacion: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
        estado: "Derivado",
        observaciones:
          "Revisado y derivado a Logística para proceso de licitación",
      },
      {
        id: "r2c",
        oficina: "Logística y Abastecimiento",
        responsable: "Ana Torres",
        fechaRecepcion: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
        fechaLimite: addPlazo(
          new Date(Date.now() - 6 * 60 * 1000),
        ).toISOString(),
        estado: "Activo",
      },
    ],
  },
]

let contadorGlobal = 1003

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null)

  if (!usuarioActual) {
    return <Login onLogin={setUsuarioActual} />
  }
  return (
    <Sistema usuario={usuarioActual} onLogout={() => setUsuarioActual(null)} />
  )
}

// ─── Login ────────────────────────────────────────────────────────────────────

function Login({ onLogin }: { onLogin: (u: Usuario) => void }) {
  const [sel, setSel] = useState<Usuario | null>(null)
  const [clave, setClave] = useState("")
  const [error, setError] = useState("")
  const [showPwd, setShowPwd] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!sel) return
    if (clave === sel.clave) {
      setError("")
      onLogin(sel)
    } else {
      setError("Contraseña incorrecta")
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{
        background:
          "linear-gradient(135deg, #1a3a1e 0%, #2d5a27 60%, #3d7535 100%)",
      }}
    >
      {/* Logo */}
      <div className="mb-8 text-center">
        <div
          className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-xl"
          style={{
            background: "rgba(255,255,255,0.15)",
            backdropFilter: "blur(8px)",
          }}
        >
          <svg viewBox="0 0 48 48" className="w-12 h-12">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
            />
            <path
              d="M14 32 L24 12 L34 32 M18 26 L30 26"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
        <div
          className="text-white text-3xl font-bold"
          style={{ fontFamily: "Instrument Serif, serif" }}
        >
          EMAP
        </div>
        <div className="text-green-200 text-sm mt-1">
          Sistema de Control de Bienes y Servicios
        </div>
        <div className="text-green-300 text-xs mt-0.5">
          Empresa de Aseo Municipal
        </div>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div
          className="px-6 py-4 border-b border-gray-100"
          style={{ background: "#f3faf0" }}
        >
          <h2 className="font-semibold text-gray-700 text-sm">
            Seleccione su usuario
          </h2>
        </div>

        {/* Usuarios */}
        <div className="p-4 grid grid-cols-1 gap-2">
          {USUARIOS.map((u) => (
            <button
              key={u.id}
              onClick={() => {
                setSel(u)
                setClave("")
                setError("")
              }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left"
              style={
                sel?.id === u.id
                  ? { borderColor: "#2d5a27", background: "#e8f5e3" }
                  : { borderColor: "#e5e7eb", background: "white" }
              }
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                style={{ background: u.avatar }}
              >
                {u.iniciales}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-800 text-sm">
                  {u.nombre}
                </div>
                <div className="text-xs text-gray-500">
                  {u.cargo} · {u.oficina}
                </div>
              </div>
              {u.rol === "admin" && (
                <span
                  className="px-2 py-0.5 rounded text-xs font-bold"
                  style={{ background: "#c97d10", color: "white" }}
                >
                  ADMIN
                </span>
              )}
              {sel?.id === u.id && (
                <svg
                  className="w-5 h-5 flex-shrink-0"
                  fill="#2d5a27"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>

        {sel && (
          <form onSubmit={submit} className="px-4 pb-5 space-y-3">
            <div className="relative">
              <input
                autoFocus
                type={showPwd ? "text" : "password"}
                value={clave}
                onChange={(e) => {
                  setClave(e.target.value)
                  setError("")
                }}
                placeholder="Contraseña"
                className="w-full px-4 py-3 border-2 rounded-xl text-sm focus:outline-none pr-10"
                style={{ borderColor: error ? "#b91c1c" : "#d1d5db" }}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-3.5 text-gray-400 text-xs"
              >
                {showPwd ? "🙈" : "👁️"}
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-600 font-medium">{error}</p>
            )}
            <div className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
              Usuarios: clave <strong>1234</strong> · Admin: clave{" "}
              <strong>admin123</strong>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-sm font-bold text-white shadow-md hover:opacity-90 transition-opacity"
              style={{ background: "#2d5a27" }}
            >
              Ingresar al Sistema →
            </button>
          </form>
        )}
      </div>
      <p className="text-green-300 text-xs mt-6">
        EMAP © {new Date().getFullYear()} · Municipalidad
      </p>
    </div>
  )
}

// ─── Sistema principal ────────────────────────────────────────────────────────

function Sistema({
  usuario,
  onLogout,
}: {
  usuario: Usuario
  onLogout: () => void
}) {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>(SOLICITUDES_INIT)
  const [vista, setVista] = useState<"dashboard" | "nueva" | "detalle">(
    "dashboard",
  )
  const [seleccionada, setSeleccionada] = useState<Solicitud | null>(null)
  const [filtro, setFiltro] = useState("Todos")
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [])

  function abrirDetalle(s: Solicitud) {
    setSeleccionada(s)
    setVista("detalle")
  }

  // Sync seleccionada con lista actualizada
  useEffect(() => {
    if (seleccionada) {
      const actualizada = solicitudes.find((s) => s.id === seleccionada.id)
      if (actualizada) setSeleccionada(actualizada)
    }
  }, [solicitudes])

  function crearSolicitud(data: any) {
    const ahora = new Date().toISOString()
    const num = contadorGlobal++

    // FLUJO CORREGIDO:
    // 1) Toda solicitud creada por un usuario se registra como origen.
    // 2) Luego se envía automáticamente a Gerencia General / Administrador.
    // 3) El administrador debe ingresar a la solicitud, revisarla en la hoja de ruta
    //    y recién desde el detalle puede derivarla a otra oficina.
    const esGerencia =
      data.oficinaOrigen === "Gerencia General" || usuario.rol === "admin"

    const hojaRuta: DerivacionRuta[] = esGerencia
      ? [
          {
            id: genId(),
            oficina: "Gerencia General",
            responsable: usuario.nombre,
            fechaRecepcion: ahora,
            fechaLimite: addPlazo(new Date(ahora)).toISOString(),
            estado: "Activo",
            observaciones:
              "Solicitud registrada en Gerencia General. Pendiente de revisión antes de derivar.",
          },
        ]
      : [
          {
            id: genId(),
            oficina: data.oficinaOrigen,
            responsable: usuario.nombre,
            fechaRecepcion: ahora,
            fechaLimite: ahora,
            fechaDerivacion: ahora,
            estado: "Derivado",
            observaciones:
              "Solicitud creada por el usuario y enviada automáticamente al administrador.",
          },
          {
            id: genId(),
            oficina: "Gerencia General",
            responsable: "Admin EMAP",
            fechaRecepcion: ahora,
            fechaLimite: addPlazo(new Date(ahora)).toISOString(),
            estado: "Activo",
            observaciones:
              "Recibido desde " +
              data.oficinaOrigen +
              ". El administrador debe revisar antes de derivar.",
          },
        ]

    const nueva: Solicitud = {
      ...data,
      id: genId(),
      numero: num,
      fechaCreacion: ahora,
      estado: "En Proceso",
      usuarioId: usuario.id,
      solicitante: usuario.nombre,
      hojaRuta,
    }
    setSolicitudes((prev) => [nueva, ...prev])
    setSeleccionada(nueva)
    setVista("detalle")
  }

  function actualizarSolicitud(updated: Solicitud) {
    setSolicitudes((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s)),
    )
    setSeleccionada(updated)
  }

  // Bandeja corregida:
  // - Admin ve todas las solicitudes.
  // - Usuario ve las solicitudes que creó.
  // - Usuario también ve las solicitudes que fueron derivadas a su oficina actual.
  // Así, cuando Gerencia deriva a Logística, Medio Ambiente, Jurídico, etc.,
  // el funcionario de esa oficina puede entrar y ver toda la hoja de ruta anterior.
  const misSolicitudes =
    usuario.rol === "admin"
      ? solicitudes
      : solicitudes.filter((s) => {
          const ultimaRuta = s.hojaRuta[s.hojaRuta.length - 1]
          const esCreador = s.usuarioId === usuario.id
          const estaEnMiOficina = ultimaRuta?.oficina === usuario.oficina
          return esCreador || estaEnMiOficina
        })

  const filtradas = misSolicitudes.filter(
    (s) => filtro === "Todos" || s.estado === filtro,
  )

  const counts = {
    total: misSolicitudes.length,
    pendiente: misSolicitudes.filter((s) => s.estado === "Pendiente").length,
    proceso: misSolicitudes.filter((s) => s.estado === "En Proceso").length,
    sinPresupuesto: misSolicitudes.filter((s) => s.estado === "Sin Presupuesto")
      .length,
    aprobado: misSolicitudes.filter((s) => s.estado === "Aprobado").length,
    completado: misSolicitudes.filter((s) => s.estado === "Completado").length,
    vencido: misSolicitudes.filter((s) => s.estado === "Vencido").length,
  }

  return (
    <div
      className="min-h-screen"
      style={{ background: "#f3faf0", fontFamily: "DM Sans, sans-serif" }}
    >
      {/* Header */}
      <header
        style={{ background: "#1a3a1e" }}
        className="sticky top-0 z-40 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: "#2d5a27" }}
              >
                <svg viewBox="0 0 40 40" className="w-8 h-8">
                  <circle
                    cx="20"
                    cy="20"
                    r="16"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  />
                  <path
                    d="M12 28 L20 10 L28 28 M15 22 L25 22"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>
              <div>
                <div className="text-white font-bold text-lg leading-none">
                  EMAP
                </div>
                <div className="text-green-400 text-xs">
                  Control de Bienes y Servicios
                </div>
              </div>
            </div>
            <div className="w-px h-7 bg-green-800 mx-1" />
            <span className="text-green-300 text-xs hidden sm:block">
              {new Date().toLocaleDateString("es-CL", {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-white text-sm font-semibold">
                {usuario.nombre}
              </div>
              <div className="text-green-400 text-xs">{usuario.cargo}</div>
            </div>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ background: usuario.avatar }}
            >
              {usuario.iniciales}
            </div>
            {usuario.rol === "admin" && (
              <span
                className="px-2 py-0.5 rounded text-xs font-bold"
                style={{ background: "#c97d10", color: "white" }}
              >
                ADMIN
              </span>
            )}
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg text-xs text-green-300 border border-green-800 hover:bg-green-900 transition-colors"
            >
              Salir
            </button>
          </div>
        </div>
        {/* Nav */}
        <div
          style={{ background: "#142e17" }}
          className="border-t border-green-900"
        >
          <div className="max-w-7xl mx-auto px-6 flex gap-1">
            {(["dashboard", "nueva"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setVista(v)}
                className="px-4 py-2.5 text-sm font-medium transition-colors"
                style={{
                  color: vista === v ? "#d4a017" : "#6dab68",
                  borderBottom:
                    vista === v ? "2px solid #d4a017" : "2px solid transparent",
                }}
              >
                {v === "dashboard"
                  ? "⊞  Panel de Control"
                  : "＋  Nueva Solicitud"}
              </button>
            ))}
            {seleccionada && (
              <button
                onClick={() => setVista("detalle")}
                className="px-4 py-2.5 text-sm font-medium transition-colors"
                style={{
                  color: vista === "detalle" ? "#d4a017" : "#6dab68",
                  borderBottom:
                    vista === "detalle"
                      ? "2px solid #d4a017"
                      : "2px solid transparent",
                }}
              >
                ↳ Hoja de Ruta: #{seleccionada.numero}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {vista === "dashboard" && (
          <Dashboard
            solicitudes={filtradas}
            counts={counts}
            filtro={filtro}
            setFiltro={setFiltro}
            onSeleccionar={abrirDetalle}
            onNueva={() => setVista("nueva")}
            tick={tick}
            usuario={usuario}
          />
        )}
        {vista === "nueva" && (
          <NuevaSolicitud
            onCrear={crearSolicitud}
            onCancelar={() => setVista("dashboard")}
            usuario={usuario}
          />
        )}
        {vista === "detalle" && seleccionada && (
          <HojaRuta
            solicitud={seleccionada}
            usuario={usuario}
            onActualizar={actualizarSolicitud}
            onVolver={() => setVista("dashboard")}
            tick={tick}
          />
        )}
      </main>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({
  solicitudes,
  counts,
  filtro,
  setFiltro,
  onSeleccionar,
  onNueva,
  tick,
  usuario,
}: any) {
  const stats = [
    {
      label: "Total",
      value: counts.total,
      color: "#1a3a1e",
      bg: "#e8f5e3",
      icon: "📋",
    },
    {
      label: "Pendientes",
      value: counts.pendiente,
      color: "#1a4080",
      bg: "#dbeafe",
      icon: "🕐",
    },
    {
      label: "En Proceso",
      value: counts.proceso,
      color: "#92400e",
      bg: "#fef3c7",
      icon: "⚙️",
    },
    {
      label: "Sin Presupuesto",
      value: counts.sinPresupuesto,
      color: "#7c2d12",
      bg: "#ffedd5",
      icon: "💰",
    },
    {
      label: "Aprobados",
      value: counts.aprobado,
      color: "#065f46",
      bg: "#d1fae5",
      icon: "✅",
    },
    {
      label: "Completados",
      value: counts.completado,
      color: "#2d5a27",
      bg: "#dcfce7",
      icon: "🏁",
    },
    {
      label: "Vencidos",
      value: counts.vencido,
      color: "#991b1b",
      bg: "#fee2e2",
      icon: "⚠️",
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#1a3a1e" }}>
            Panel de Control
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {usuario.rol === "admin"
              ? "Vista administrador — todas las solicitudes"
              : `Bandeja de mi oficina y solicitudes creadas — ${usuario.oficina}`}
          </p>
        </div>
        <button
          onClick={onNueva}
          className="px-4 py-2 rounded-lg text-sm font-bold text-white shadow hover:opacity-90"
          style={{ background: "#2d5a27" }}
        >
          + Nueva Solicitud
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl p-3 shadow-sm border border-white"
            style={{ background: s.bg }}
          >
            <div className="text-lg mb-0.5">{s.icon}</div>
            <div className="text-2xl font-bold" style={{ color: s.color }}>
              {s.value}
            </div>
            <div
              className="text-xs font-medium"
              style={{ color: s.color, opacity: 0.75 }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {[
          "Todos",
          "Pendiente",
          "En Proceso",
          "Sin Presupuesto",
          "Aprobado",
          "Derivado",
          "Completado",
          "Vencido",
        ].map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all"
            style={
              filtro === f
                ? {
                    background: "#2d5a27",
                    color: "white",
                    borderColor: "#2d5a27",
                  }
                : {
                    background: "white",
                    color: "#4a5568",
                    borderColor: "#d1d5db",
                  }
            }
          >
            {f}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div
          className="px-5 py-3 border-b border-gray-100 flex items-center justify-between"
          style={{ background: "#f3faf0" }}
        >
          <h2 className="font-semibold text-sm" style={{ color: "#1a3a1e" }}>
            Registro de Solicitudes
          </h2>
          <span className="text-xs text-gray-500">
            {solicitudes.length} registro{solicitudes.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#f9fbf9" }}>
                {[
                  "N° Solicitud",
                  "Tipo",
                  "Descripción",
                  "Solicitante",
                  "Oficina Actual",
                  "Creación",
                  "Prioridad",
                  "Estado",
                  "Tiempo",
                  "",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {solicitudes.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-12 text-center text-gray-400 text-sm"
                  >
                    No hay solicitudes
                  </td>
                </tr>
              )}
              {solicitudes.map((s: Solicitud) => {
                const ultima = s.hojaRuta[s.hojaRuta.length - 1]
                const ms =
                  ultima.estado === "Activo"
                    ? msRestantes(ultima.fechaLimite)
                    : 0
                const pct =
                  ultima.estado === "Activo"
                    ? pctTiempo(ultima.fechaRecepcion, ultima.fechaLimite)
                    : 100
                const urgente =
                  ms < 60000 && ms > 0 && ultima.estado === "Activo"
                const vencido = ms === 0 && ultima.estado === "Activo"
                return (
                  <tr
                    key={s.id}
                    className="hover:bg-green-50 transition-colors cursor-pointer"
                    onClick={() => onSeleccionar(s)}
                  >
                    <td className="px-4 py-3">
                      <span
                        className="font-mono text-xs font-bold"
                        style={{ color: "#2d5a27" }}
                      >
                        #{s.numero}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          s.tipo === "Bien"
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-teal-100 text-teal-700"
                        }`}
                      >
                        {s.tipo}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="truncate text-gray-800 text-xs">
                        {s.descripcion}
                      </div>
                      <div className="text-xs text-gray-400">{s.categoria}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700">
                      {s.solicitante}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {ultima.oficina}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {fmtDateTime(s.fechaCreacion)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ background: colorPrioridad[s.prioridad] }}
                        />
                        <span className="text-xs">{s.prioridad}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${colorEstado[s.estado]}`}
                      >
                        {s.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {ultima.estado === "Activo" ? (
                        <div className="min-w-20 space-y-1">
                          <div
                            className="text-xs font-mono font-semibold"
                            style={{
                              color: vencido
                                ? "#b91c1c"
                                : urgente
                                  ? "#c97d10"
                                  : "#2d5a27",
                            }}
                          >
                            {vencido ? "VENCIDO" : formatMs(ms)}
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full"
                              style={{
                                width: `${pct}%`,
                                background: vencido
                                  ? "#b91c1c"
                                  : urgente
                                    ? "#c97d10"
                                    : "#2d5a27",
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        className="text-xs font-medium hover:underline"
                        style={{ color: "#2d5a27" }}
                        onClick={(e) => {
                          e.stopPropagation()
                          onSeleccionar(s)
                        }}
                      >
                        Ver →
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ─── Nueva Solicitud ──────────────────────────────────────────────────────────

function NuevaSolicitud({
  onCrear,
  onCancelar,
  usuario,
}: {
  onCrear: (d: any) => void
  onCancelar: () => void
  usuario: Usuario
}) {
  const [form, setForm] = useState({
    tipo: "Bien" as "Bien" | "Servicio",
    descripcion: "",
    categoria: CATEGORIAS[0],
    prioridad: "Media" as "Alta" | "Media" | "Baja",
    oficinaOrigen: usuario.oficina,
  })
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.descripcion.trim()) return
    onCrear(form)
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b" style={{ background: "#1a3a1e" }}>
          <h2 className="font-bold text-white">
            Nueva Solicitud de Bien o Servicio
          </h2>
          <p className="text-green-300 text-xs mt-0.5">
            El número de solicitud se asigna automáticamente · Plazo: 5 minutos
            por oficina
          </p>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Tipo
            </label>
            <div className="flex gap-3">
              {(["Bien", "Servicio"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set("tipo", t)}
                  className="flex-1 py-2.5 rounded-lg border-2 text-sm font-semibold transition-all"
                  style={
                    form.tipo === t
                      ? {
                          borderColor: "#2d5a27",
                          background: "#e8f5e3",
                          color: "#1a3a1e",
                        }
                      : {
                          borderColor: "#e5e7eb",
                          background: "white",
                          color: "#9ca3af",
                        }
                  }
                >
                  {t === "Bien" ? "📦 Bien" : "🔧 Servicio"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Descripción <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={form.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
              placeholder="Describa el bien o servicio requerido..."
              className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none resize-none"
              style={{ borderColor: "#d1d5db" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Categoría
              </label>
              <select
                value={form.categoria}
                onChange={(e) => set("categoria", e.target.value)}
                className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none bg-white"
                style={{ borderColor: "#d1d5db" }}
              >
                {CATEGORIAS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Prioridad
              </label>
              <select
                value={form.prioridad}
                onChange={(e) => set("prioridad", e.target.value as any)}
                className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none bg-white"
                style={{ borderColor: "#d1d5db" }}
              >
                <option>Alta</option>
                <option>Media</option>
                <option>Baja</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Oficina Origen
            </label>
            <select
              value={form.oficinaOrigen}
              onChange={(e) => set("oficinaOrigen", e.target.value)}
              className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none bg-white"
              style={{ borderColor: "#d1d5db" }}
            >
              {OFICINAS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>

          <div
            className="rounded-lg p-3 flex gap-2"
            style={{ background: "#f0fdf4", border: "1px solid #86efac" }}
          >
            <span>🏢</span>
            <div>
              <p className="text-xs font-bold text-green-900">
                Derivación obligatoria a Gerencia General
              </p>
              <p className="text-xs text-green-800 mt-0.5">
                Toda solicitud se envía primero a{" "}
                <strong>Gerencia General</strong>, quien la revisará y derivará
                a la oficina que corresponda. Plazo por oficina:{" "}
                <strong>5 minutos</strong>.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onCancelar}
              className="flex-1 py-2.5 rounded-lg border text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-lg text-sm font-bold text-white hover:opacity-90"
              style={{ background: "#2d5a27" }}
            >
              Crear Solicitud →
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Hoja de Ruta ─────────────────────────────────────────────────────────────

function HojaRuta({
  solicitud,
  usuario,
  onActualizar,
  onVolver,
  tick,
}: {
  solicitud: Solicitud
  usuario: Usuario
  onActualizar: (s: Solicitud) => void
  onVolver: () => void
  tick: number
}) {
  const [modal, setModal] =
    useState<"derivar" | "presupuesto" | "aprobar" | "requisitos" | null>(null)
  const [derivarForm, setDerivarForm] = useState({
    oficina: OFICINAS[0],
    responsable: "",
    obs: "",
  })
  const [motivoPresupuesto, setMotivoPresupuesto] = useState("")
  const [distribuidor, setDistribuidor] = useState("")
  const [nuevosRequisitos, setNuevosRequisitos] = useState(["", "", ""])

  const ultima = solicitud.hojaRuta[solicitud.hojaRuta.length - 1]
  const ms = ultima.estado === "Activo" ? msRestantes(ultima.fechaLimite) : 0
  const pct =
    ultima.estado === "Activo"
      ? pctTiempo(ultima.fechaRecepcion, ultima.fechaLimite)
      : 100
  const urgente = ms < 60000 && ms > 0
  const vencido = ms === 0 && ultima.estado === "Activo"
  const esAdmin = usuario.rol === "admin"
  const esOficinaActual = ultima.oficina === usuario.oficina
  const canAct = solicitud.estado !== "Completado"
  const puedeGestionar = canAct && (esAdmin || esOficinaActual)
  const oficinasDestino = OFICINAS.filter((o) => o !== ultima.oficina)

  useEffect(() => {
    if (
      oficinasDestino.length > 0 &&
      !oficinasDestino.includes(derivarForm.oficina)
    ) {
      setDerivarForm((f) => ({ ...f, oficina: oficinasDestino[0] }))
    }
  }, [ultima.oficina])

  function abrirModalDerivar() {
    setDerivarForm({
      oficina: oficinasDestino[0] || "",
      responsable: "",
      obs: "",
    })
    setModal("derivar")
  }

  function derivar(e: React.FormEvent) {
    e.preventDefault()
    const ahora = new Date().toISOString()
    const updated: Solicitud = {
      ...solicitud,
      estado: "Derivado",
      hojaRuta: (solicitud.hojaRuta.map((r, i) =>
        i === solicitud.hojaRuta.length - 1
          ? {
              ...r,
              estado: "Derivado" as const,
              fechaDerivacion: ahora,
              observaciones: derivarForm.obs || r.observaciones,
            }
          : r,
      ) as DerivacionRuta[]).concat({
        id: genId(),
        oficina: derivarForm.oficina,
        responsable: derivarForm.responsable,
        fechaRecepcion: ahora,
        fechaLimite: addPlazo(new Date(ahora)).toISOString(),
        estado: "Activo" as const,
        observaciones: derivarForm.obs,
      }),
    }
    onActualizar(updated)
    setModal(null)
  }

  function marcarSinPresupuesto(e: React.FormEvent) {
    e.preventDefault()
    const ahora = new Date().toISOString()
    const updated: Solicitud = {
      ...solicitud,
      estado: "Sin Presupuesto",
      motivoRechazo: motivoPresupuesto,
      hojaRuta: solicitud.hojaRuta.map((r, i) =>
        i === solicitud.hojaRuta.length - 1
          ? {
              ...r,
              estado: "Vencido",
              fechaDerivacion: ahora,
              observaciones: `SIN PRESUPUESTO: ${motivoPresupuesto}`,
            }
          : r,
      ),
    }
    onActualizar(updated)
    setModal(null)
    setMotivoPresupuesto("")
  }

  function aprobarConRequisitos(e: React.FormEvent) {
    e.preventDefault()
    const ahora = new Date().toISOString()
    const reqs: RequisitoDistribuidor[] = nuevosRequisitos
      .filter((r) => r.trim())
      .map((r) => ({ id: genId(), descripcion: r.trim(), recibido: false }))
    const updated: Solicitud = {
      ...solicitud,
      estado: "Aprobado",
      distribuidor,
      requisitos: reqs,
      hojaRuta: solicitud.hojaRuta.map((r, i) =>
        i === solicitud.hojaRuta.length - 1
          ? {
              ...r,
              estado: "Completado",
              fechaDerivacion: ahora,
              observaciones: `Aprobado. Distribuidor: ${distribuidor}`,
            }
          : r,
      ),
    }
    onActualizar(updated)
    setModal(null)
  }

  function toggleRequisito(reqId: string) {
    const ahora = new Date().toISOString()
    const updated: Solicitud = {
      ...solicitud,
      requisitos: solicitud.requisitos?.map((r) =>
        r.id === reqId
          ? {
              ...r,
              recibido: !r.recibido,
              fechaRecepcion: !r.recibido ? ahora : undefined,
            }
          : r,
      ),
    }
    const todosRecibidos = updated.requisitos?.every((r) => r.recibido)
    if (todosRecibidos) updated.estado = "Completado"
    onActualizar(updated)
  }

  return (
    <div className="space-y-5">
      <button
        onClick={onVolver}
        className="flex items-center gap-1.5 text-sm font-medium hover:underline"
        style={{ color: "#2d5a27" }}
      >
        ← Volver al Panel
      </button>

      {/* Encabezado */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4" style={{ background: "#1a3a1e" }}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <span className="font-mono text-xl font-bold text-white">
                  #{solicitud.numero}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${colorEstado[solicitud.estado]}`}
                >
                  {solicitud.estado}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${
                    solicitud.tipo === "Bien"
                      ? "bg-indigo-700 text-indigo-100"
                      : "bg-teal-700 text-teal-100"
                  }`}
                >
                  {solicitud.tipo}
                </span>
              </div>
              <p className="text-green-200 text-sm max-w-xl">
                {solicitud.descripcion}
              </p>
              <p className="text-green-400 text-xs mt-1">
                {solicitud.categoria} · Prioridad {solicitud.prioridad} ·{" "}
                {solicitud.solicitante} · {solicitud.oficinaOrigen}
              </p>
            </div>
            {/* Acciones */}
            {puedeGestionar && (
              <div className="flex flex-wrap gap-2 flex-shrink-0">
                {solicitud.estado !== "Aprobado" &&
                  solicitud.estado !== "Sin Presupuesto" &&
                  solicitud.estado !== "Completado" && (
                    <>
                      <button
                        onClick={abrirModalDerivar}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white"
                        style={{ background: "#2d5a27" }}
                      >
                        Derivar →
                      </button>
                      {esAdmin && (
                        <>
                          <button
                            onClick={() => {
                              setDistribuidor("")
                              setNuevosRequisitos(["", "", ""])
                              setModal("aprobar")
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white"
                            style={{ background: "#065f46" }}
                          >
                            ✓ Aprobar
                          </button>
                          <button
                            onClick={() => setModal("presupuesto")}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white"
                            style={{ background: "#7c2d12" }}
                          >
                            💰 Sin Presupuesto
                          </button>
                        </>
                      )}
                    </>
                  )}
              </div>
            )}
          </div>
        </div>

        {/* Temporizador */}
        {ultima.estado === "Activo" && (
          <div
            className="px-6 py-4 flex items-center gap-5"
            style={{
              background: vencido ? "#fff5f5" : urgente ? "#fffbeb" : "#f3faf0",
            }}
          >
            <div
              className="text-4xl font-bold font-mono"
              style={{
                color: vencido ? "#b91c1c" : urgente ? "#c97d10" : "#2d5a27",
              }}
            >
              {formatMs(ms)}
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1.5">
                <span
                  className="font-semibold"
                  style={{
                    color: vencido
                      ? "#b91c1c"
                      : urgente
                        ? "#c97d10"
                        : "#2d5a27",
                  }}
                >
                  {vencido
                    ? "⚠ TIEMPO VENCIDO"
                    : urgente
                      ? `⚠ ¡Urgente! Menos de 1 minuto`
                      : `Tiempo restante en ${ultima.oficina}`}
                </span>
                <span className="text-gray-500">
                  Límite: {fmtDateTime(ultima.fechaLimite)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    background: vencido
                      ? "#b91c1c"
                      : urgente
                        ? "#c97d10"
                        : "#2d5a27",
                  }}
                />
              </div>
              <div className="flex justify-between text-xs mt-1 text-gray-400">
                <span>Recibido: {fmtDateTime(ultima.fechaRecepcion)}</span>
                <span>{pct.toFixed(0)}% transcurrido · Plazo 5 min</span>
              </div>
            </div>
          </div>
        )}

        {/* Sin presupuesto banner */}
        {solicitud.estado === "Sin Presupuesto" && solicitud.motivoRechazo && (
          <div
            className="px-6 py-3 flex gap-3 items-start"
            style={{ background: "#fff7ed", borderTop: "1px solid #fed7aa" }}
          >
            <span className="text-xl">💰</span>
            <div>
              <p className="font-semibold text-orange-800 text-sm">
                Solicitud sin presupuesto disponible
              </p>
              <p className="text-orange-700 text-xs mt-0.5">
                {solicitud.motivoRechazo}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Hoja de ruta tabla */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-3 border-b" style={{ background: "#f3faf0" }}>
          <h3 className="font-bold text-sm" style={{ color: "#1a3a1e" }}>
            Hoja de Ruta — Registro de Correspondencia
          </h3>
          <p className="text-xs text-gray-500">
            Trazabilidad del recorrido · Plazo máximo por oficina: 5 minutos
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#f9fbf9" }}>
                {[
                  "N°",
                  "Oficina",
                  "Responsable",
                  "Recepción",
                  "Plazo Límite",
                  "Derivación",
                  "Tiempo gestionado",
                  "Estado",
                  "Observaciones",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {solicitud.hojaRuta.map((r, i) => {
                const esActual = i === solicitud.hojaRuta.length - 1
                const gestionado = r.fechaDerivacion
                  ? `${((new Date(r.fechaDerivacion).getTime() - new Date(r.fechaRecepcion).getTime()) / 60000).toFixed(1)} min`
                  : r.estado === "Activo"
                    ? `${((Date.now() - new Date(r.fechaRecepcion).getTime()) / 60000).toFixed(1)} min (activo)`
                    : "—"
                return (
                  <tr
                    key={r.id}
                    style={{ background: esActual ? "#f0faf0" : "white" }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{
                            background: esActual ? "#2d5a27" : "#9ca3af",
                          }}
                        >
                          {i + 1}
                        </div>
                        {esActual && (
                          <span
                            className="text-xs font-medium"
                            style={{ color: "#2d5a27" }}
                          >
                            Actual
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-sm text-gray-800">
                      {r.oficina}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700">
                      {r.responsable}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600 whitespace-nowrap">
                      {fmtDateTime(r.fechaRecepcion)}
                    </td>
                    <td
                      className="px-4 py-3 text-xs font-mono font-semibold whitespace-nowrap"
                      style={{ color: "#c97d10" }}
                    >
                      {fmtDateTime(r.fechaLimite)}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600 whitespace-nowrap">
                      {r.fechaDerivacion ? fmtDateTime(r.fechaDerivacion) : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-700">
                      {gestionado}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          r.estado === "Activo"
                            ? "bg-blue-100 text-blue-700"
                            : r.estado === "Derivado"
                              ? "bg-purple-100 text-purple-700"
                              : r.estado === "Completado"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}
                      >
                        {r.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-xs">
                      <div className="truncate">{r.observaciones || "—"}</div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div
          className="px-5 py-2 border-t text-xs text-gray-400 flex gap-4"
          style={{ background: "#fafbfa" }}
        >
          <span>Impreso: {fmtDateTime(new Date().toISOString())}</span>
          <span>·</span>
          <span>EMAP · Sistema de Control · Plazo: 5 min/oficina</span>
        </div>
      </div>

      {/* Requisitos distribuidor */}
      {solicitud.estado === "Aprobado" || solicitud.estado === "Completado"
        ? solicitud.requisitos &&
          solicitud.requisitos.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div
                className="px-5 py-3 border-b flex items-center justify-between"
                style={{ background: "#f3faf0" }}
              >
                <div>
                  <h3
                    className="font-bold text-sm"
                    style={{ color: "#1a3a1e" }}
                  >
                    Requisitos del Distribuidor — Recepción de Equipos
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Distribuidor: <strong>{solicitud.distribuidor}</strong> ·{" "}
                    {solicitud.requisitos.filter((r) => r.recibido).length}/
                    {solicitud.requisitos.length} ítems recibidos
                  </p>
                </div>
                {solicitud.estado === "Completado" && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    🏁 Recepción Completada
                  </span>
                )}
              </div>
              <div className="p-5 space-y-3">
                {solicitud.requisitos.map((req) => (
                  <label
                    key={req.id}
                    className="flex items-start gap-3 cursor-pointer group"
                  >
                    <div
                      className="w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all"
                      style={{
                        borderColor: req.recibido ? "#2d5a27" : "#d1d5db",
                        background: req.recibido ? "#2d5a27" : "white",
                        cursor:
                          solicitud.estado === "Completado" && req.recibido
                            ? "default"
                            : "pointer",
                      }}
                      onClick={() => toggleRequisito(req.id)}
                    >
                      {req.recibido && (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium ${
                          req.recibido
                            ? "line-through text-gray-400"
                            : "text-gray-800"
                        }`}
                      >
                        {req.descripcion}
                      </p>
                      {req.recibido && req.fechaRecepcion && (
                        <p className="text-xs text-green-600 mt-0.5">
                          ✓ Recibido el {fmtDateTime(req.fechaRecepcion)}
                        </p>
                      )}
                    </div>
                  </label>
                ))}
                {solicitud.requisitos.every((r) => r.recibido) && (
                  <div
                    className="rounded-lg p-3 mt-2 flex gap-2"
                    style={{
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                    }}
                  >
                    <span>🎉</span>
                    <p className="text-sm font-semibold text-green-800">
                      Todos los ítems han sido recepcionados. Solicitud
                      completada.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )
        : null}

      {/* ── Modales ─────────────────────────────────────── */}

      {/* Modal Derivar */}
      {modal === "derivar" && (
        <Modal
          titulo="Derivar Solicitud a Otra Oficina"
          sub={`#${solicitud.numero} · Nueva etapa con 5 minutos de plazo`}
          onClose={() => setModal(null)}
        >
          <form onSubmit={derivar} className="space-y-4">
            <Field label="Oficina Destino">
              <select
                value={derivarForm.oficina}
                onChange={(e) =>
                  setDerivarForm((f) => ({ ...f, oficina: e.target.value }))
                }
                className="field-input"
              >
                {oficinasDestino.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Responsable Receptor *">
              <input
                required
                type="text"
                value={derivarForm.responsable}
                onChange={(e) =>
                  setDerivarForm((f) => ({ ...f, responsable: e.target.value }))
                }
                placeholder="Nombre del funcionario"
                className="field-input"
              />
            </Field>
            <Field label="Motivo">
              <textarea
                rows={2}
                value={derivarForm.obs}
                onChange={(e) =>
                  setDerivarForm((f) => ({ ...f, obs: e.target.value }))
                }
                placeholder="Motivo de la derivación..."
                className="field-input resize-none"
              />
            </Field>
            <ModalBtns
              onClose={() => setModal(null)}
              label="Confirmar Derivación"
              color="#2d5a27"
            />
          </form>
        </Modal>
      )}

      {/* Modal Sin Presupuesto */}
      {modal === "presupuesto" && (
        <Modal
          titulo="Marcar como Sin Presupuesto"
          sub="El área requerida no dispone de fondos suficientes"
          onClose={() => setModal(null)}
        >
          <form onSubmit={marcarSinPresupuesto} className="space-y-4">
            <div
              className="rounded-lg p-3 flex gap-2"
              style={{ background: "#fff7ed", border: "1px solid #fed7aa" }}
            >
              <span>💰</span>
              <p className="text-xs text-orange-800">
                Al confirmar, el estado cambiará a{" "}
                <strong>Sin Presupuesto</strong> y se cerrará la etapa actual en
                la hoja de ruta.
              </p>
            </div>
            <Field label="Motivo / Justificación *">
              <textarea
                required
                rows={3}
                value={motivoPresupuesto}
                onChange={(e) => setMotivoPresupuesto(e.target.value)}
                placeholder="Explique por qué no hay presupuesto disponible..."
                className="field-input resize-none"
              />
            </Field>
            <ModalBtns
              onClose={() => setModal(null)}
              label="Confirmar Sin Presupuesto"
              color="#7c2d12"
            />
          </form>
        </Modal>
      )}

      {/* Modal Aprobar + Requisitos */}
      {modal === "aprobar" && (
        <Modal
          titulo="Aprobar Solicitud y Solicitar Requisitos"
          sub={`#${solicitud.numero} · Ingrese datos del distribuidor`}
          onClose={() => setModal(null)}
        >
          <form onSubmit={aprobarConRequisitos} className="space-y-4">
            <Field label="Empresa Distribuidora *">
              <input
                required
                type="text"
                value={distribuidor}
                onChange={(e) => setDistribuidor(e.target.value)}
                placeholder="Nombre de la empresa distribuidora"
                className="field-input"
              />
            </Field>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                Requisitos / Ítems a Recepcionar
              </label>
              {nuevosRequisitos.map((r, i) => (
                <input
                  key={i}
                  type="text"
                  value={r}
                  onChange={(e) =>
                    setNuevosRequisitos((prev) =>
                      prev.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                  placeholder={`Ítem ${i + 1} (ej. Factura, Guía de despacho, Garantía...)`}
                  className="field-input mb-2"
                />
              ))}
              <button
                type="button"
                onClick={() => setNuevosRequisitos((p) => [...p, ""])}
                className="text-xs font-medium hover:underline"
                style={{ color: "#2d5a27" }}
              >
                + Agregar ítem
              </button>
            </div>
            <div
              className="rounded-lg p-3 flex gap-2"
              style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}
            >
              <span>✅</span>
              <p className="text-xs text-green-800">
                Al aprobar, se generará una lista de verificación para
                recepcionar los ítems con check una vez que lleguen del
                distribuidor.
              </p>
            </div>
            <ModalBtns
              onClose={() => setModal(null)}
              label="Aprobar y Generar Checklist"
              color="#065f46"
            />
          </form>
        </Modal>
      )}
    </div>
  )
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

function Modal({
  titulo,
  sub,
  onClose,
  children,
}: {
  titulo: string
  sub: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(26,58,30,0.6)" }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b" style={{ background: "#1a3a1e" }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="font-bold text-white text-sm">{titulo}</h4>
              <p className="text-green-300 text-xs mt-0.5">{sub}</p>
            </div>
            <button
              onClick={onClose}
              className="text-green-400 hover:text-white text-lg leading-none"
            >
              ×
            </button>
          </div>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
        {label}
      </label>
      {children}
    </div>
  )
}

function ModalBtns({
  onClose,
  label,
  color,
}: {
  onClose: () => void
  label: string
  color: string
}) {
  return (
    <div className="flex gap-3 pt-1">
      <button
        type="button"
        onClick={onClose}
        className="flex-1 py-2.5 rounded-lg border text-sm font-medium text-gray-600 hover:bg-gray-50"
      >
        Cancelar
      </button>
      <button
        type="submit"
        className="flex-1 py-2.5 rounded-lg text-sm font-bold text-white hover:opacity-90"
        style={{ background: color }}
      >
        {label}
      </button>
    </div>
  )
}
