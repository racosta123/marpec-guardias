// Sustituto en memoria del SDK de Firebase SOLO para probar la interfaz en el navegador (tests/ui).
// Se inyecta con un import map desde tools/serve.mjs --fake. Nunca se publica con la app.
const DIA = 86400000;
const p = new URLSearchParams(location.search);
const ROL = p.get("rol") || "admin";
const UID = { admin: "adm1", supervisor: "sup1", guardia: "g-G001" }[ROL];

const ahora = Date.now();
const lunes0 = (() => {
  const d = new Date(ahora - 7 * 3600e3);
  const dow = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow) + 7 * 3600e3;
})();
const t = (dia, h1, h2, sitioId, guardiaUid, sup) => ({
  sitioId, sitioNombre: sitioId === "siteA" ? "Plaza Norte" : "Bodega Sur", supervisorUid: sup, guardiaUid,
  inicioMs: lunes0 + dia * DIA + h1 * 3600e3, finMs: lunes0 + dia * DIA + h2 * 3600e3, plantilla: "diurno", estado: "programado",
});

export const store = {
  usuarios: {
    adm1: { nombre: "Ana Admin", rol: "admin", activo: true },
    sup1: { nombre: "Sara Supervisora", rol: "supervisor", activo: true, email: "sara@marpec.mx" },
    sup2: { nombre: "Saúl Supervisor", rol: "supervisor", activo: true, email: "saul@marpec.mx" },
    "g-G001": { nombre: "Gael Guardia", rol: "guardia", numeroEmpleado: "G001", activo: true, sitiosAsignados: ["siteA"] },
    "g-G002": { nombre: "Gema Guardia", rol: "guardia", numeroEmpleado: "G002", activo: true, sitiosAsignados: [] },
    "g-G003": { nombre: "Beto Baja", rol: "guardia", numeroEmpleado: "G003", activo: false, prueba: true },
  },
  sitios: {
    siteA: { telefonoEmergencia: "662 123 4567", nombre: "Plaza Norte", cliente: "ACME", direccion: "Blvd. Kino 100", consignas: "1. Registrar visitantes.\n2. Rondín cada 2 horas.", supervisorUid: "sup1", lat: 29.0729, lng: -110.9559, precisionM: 12, radioM: 100, qrVersion: 1, activo: true },
    siteB: { nombre: "Bodega Sur", cliente: "Logística SA", direccion: "Calle 5", consignas: "", supervisorUid: "sup2", lat: null, lng: null, radioM: 100, qrVersion: 1, activo: true },
  },
  turnos: {
    t1: t(0, 7, 19, "siteA", "g-G001", "sup1"),
    t2: t(1, 7, 19, "siteA", null, "sup1"),
    t3: t(2, 19, 31, "siteA", "g-G001", "sup1"),
    t4: t(0, 7, 19, "siteB", "g-G002", "sup2"),
  },
  configuracion: { empresa: { toleranciaRetardoMin: 10, limiteFaltaMin: 30, retardosPorFalta: 3 } },
  auditoria: {
    e1: { actorNombre: "Ana Admin", actorUid: "adm1", actorRol: "admin", accion: "sitio.alta", objetivo: "siteA", detalle: "{\"nombre\":\"Plaza Norte\"}", ts: { toMillis: () => ahora - 3600e3 } },
  },
};
window.__store = store;
// Próximo turno del guardia de prueba (en 2 h)
store.turnos.t5 = { sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", inicioMs: ahora + 20 * 60e3, finMs: ahora + 12.33 * 3600e3, plantilla: "diurno", estado: "programado" };
// Asistencias simuladas (las calcula el Worker en producción)
const dia = (ms) => new Date(ms - 7 * 3600e3).toISOString().slice(0, 10);
store.asistencias = {
  t1: { turnoId: "t1", sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", guardiaNombre: "Gael Guardia", inicioMs: store.turnos.t1.inicioMs, finMs: store.turnos.t1.finMs, fecha: dia(store.turnos.t1.inicioMs),
    estado: "cumplido", entradaMs: store.turnos.t1.inicioMs + 15 * 60e3, salidaMs: store.turnos.t1.finMs + 50 * 60e3, retardo: true, retardoMin: 15, falta: false, minutosExtra: 50, extraEstado: "pendiente", extraEnCurso: false,
    fotoEntrada: true, fotoSalida: true, entradaDistanciaM: 12, entradaPrecisionM: 9, notasEntrega: "Portón 2 con falla.", ajustes: 0, relevoAlerta: false },
  t4: { turnoId: "t4", sitioId: "siteB", sitioNombre: "Bodega Sur", supervisorUid: "sup2", guardiaUid: "g-G002", guardiaNombre: "Gema Guardia", inicioMs: store.turnos.t4.inicioMs, finMs: store.turnos.t4.finMs, fecha: dia(store.turnos.t4.inicioMs),
    estado: "falta", entradaMs: null, salidaMs: null, retardo: false, falta: true, motivoFalta: "sin_entrada", minutosExtra: 0, extraEstado: "ninguno", relevoAlerta: false, ajustes: 0 },
  t5: { turnoId: "t5", sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", guardiaNombre: "Gael Guardia", inicioMs: store.turnos.t5.inicioMs, finMs: store.turnos.t5.finMs, fecha: dia(store.turnos.t5.inicioMs),
    estado: "por_marcar", entradaMs: null, salidaMs: null, retardo: false, falta: false, minutosExtra: 0, extraEstado: "ninguno", relevoAlerta: false, ajustes: 0, ventanaEntradaDesdeMs: store.turnos.t5.inicioMs - 30 * 60e3 },
  t3: { turnoId: "t3", sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", guardiaNombre: "Gael Guardia", inicioMs: store.turnos.t3.inicioMs, finMs: store.turnos.t3.finMs, fecha: dia(store.turnos.t3.inicioMs),
    estado: "relevo_no_llego", entradaMs: store.turnos.t3.inicioMs, salidaMs: null, retardo: false, falta: false, minutosExtra: 45, extraEstado: "pendiente", extraEnCurso: true, relevoAlerta: true, relevoRequerido: true, relevoLlegado: false, fotoEntrada: true, ajustes: 0 },
};

// Con ?entrada=1 el guardia ya marcó entrada (para probar rondines)
if (p.get("entrada")) Object.assign(store.asistencias.t5, { estado: "en_turno", entradaMs: ahora - 10 * 60e3, ventanaEntradaDesdeMs: ahora - 40 * 60e3 });
store.turnos.t5.inicioMs = p.get("entrada") ? ahora - 10 * 60e3 : store.turnos.t5.inicioMs;
store.asistencias.t5.inicioMs = store.turnos.t5.inicioMs;

// ?hace=4.1 (con entrada=1): el turno del guardia empezó hace 4.1 h y dura 12 h (para capturas del rediseño)
if (p.get("hace")) {
  const hh = Number(p.get("hace"));
  store.turnos.t5.inicioMs = ahora - hh * 3600e3; store.turnos.t5.finMs = store.turnos.t5.inicioMs + 12 * 3600e3;
  Object.assign(store.asistencias.t5, { inicioMs: store.turnos.t5.inicioMs, finMs: store.turnos.t5.finMs, entradaMs: store.turnos.t5.inicioMs + 6 * 60e3, estado: "en_turno" });
}

// Fase 4: puntos, programa y rondines simulados
store.puntos = {
  p1: { sitioId: "siteA", supervisorUid: "sup1", nombre: "Portón", descripcion: "Entrada principal", orden: 1, qrVersion: 1, lat: 29.0729, lng: -110.9559, radioM: 30, activo: true },
  p2: { sitioId: "siteA", supervisorUid: "sup1", nombre: "Bodega", descripcion: "", orden: 2, qrVersion: 1, lat: null, lng: null, radioM: 30, activo: true },
  p3: { sitioId: "siteA", supervisorUid: "sup1", nombre: "Azotea", descripcion: "Escalera norte", orden: 3, qrVersion: 1, lat: null, lng: null, radioM: 30, activo: false },
};
store.programasRondin = { siteA: { sitioId: "siteA", supervisorUid: "sup1", modo: "ordenada", frecuencia: { tipo: "cada_horas", cadaHoras: 2 }, toleranciaInicioMin: 15, toleranciaFinMin: 45, activo: true } };
const rd = (id, indice, estado, hechos, extra = {}) => ({ rondinId: id, turnoId: "t1", indice, sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", guardiaNombre: "Gael Guardia", modo: "ordenada",
  fecha: dia(ahora), programadoMs: Math.max(ahora - (3 - indice) * 3600e3, Date.parse(dia(ahora) + "T00:00:00Z") + 7 * 3600e3 + (indice + 1) * 60e3), estado, hechos, total: 3, porcentaje: Math.round((hechos / 3) * 100), faltantes: [], saltados: [], justificadoPor: null,
  detalle: [{ puntoId: "p1", nombre: "Portón", orden: 1, hecho: hechos > 0, tsMs: ahora - 3 * 3600e3, origen: "escaneo", nota: "Candado flojo", foto: hechos > 0, distanciaM: 8 }, { puntoId: "p2", nombre: "Bodega", orden: 2, hecho: hechos > 1, tsMs: ahora - 3 * 3600e3 + 240000, origen: "escaneo" }, { puntoId: "p3", nombre: "Azotea", orden: 3, hecho: hechos > 2, tsMs: ahora - 3 * 3600e3 + 480000, origen: "escaneo" }], ...extra });
store.rondines = {
  t1_0: rd("t1_0", 0, "completo", 3),
  t1_1: rd("t1_1", 1, "incompleto", 1, { faltantes: [{ puntoId: "p2", nombre: "Bodega" }, { puntoId: "p3", nombre: "Azotea" }], saltados: ["Bodega", "Azotea"] }),
  t1_2: rd("t1_2", 2, "no_iniciado", 0),
};

// Fase 5: incidencias y visitantes simulados
store.incidenciasResumen = {
  i1: { incidenciaId: "i1", sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", guardiaNombre: "Gael Guardia", turnoId: "t1", tipoId: "robo", tipoNombre: "Robo", gravedad: "alta", descripcion: "Candado forzado en el portón principal.",
    creadoMs: ahora - 2 * 3600e3, lat: 29.07, lng: -110.95, distanciaM: 14, nFotos: 2, estado: "abierta", alta: true, seguimientos: [] },
  i2: { incidenciaId: "i2", sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", guardiaNombre: "Gael Guardia", turnoId: "t1", tipoId: "falla_electrica", tipoNombre: "Falla eléctrica", gravedad: "baja", descripcion: "Luminaria del pasillo apagada.",
    creadoMs: ahora - 5 * 3600e3, nFotos: 0, estado: "en_atencion", alta: false, seguimientos: [{ tipo: "estado", estadoNuevo: "en_atencion", texto: "Se avisó a mantenimiento.", autorNombre: "Sara Supervisora", autorRol: "supervisor", tsMs: ahora - 4 * 3600e3 }] },
  i3: { incidenciaId: "i3", sitioId: "siteB", sitioNombre: "Bodega Sur", supervisorUid: "sup2", guardiaUid: "g-G002", guardiaNombre: "Gema Guardia", turnoId: "t4", tipoId: "otro", tipoNombre: "Otro", gravedad: "alta", descripcion: "Incidencia de otro sitio.", creadoMs: ahora - 3600e3, nFotos: 0, estado: "abierta", alta: true, seguimientos: [] },
};
store.visitantesVista = {
  v1: { visitanteId: "v1", sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", nombre: "Luis Pérez", visitaA: "Casa 12", motivo: "visita", empresa: "", placas: "ABC-123", guardiaNombre: "Gael Guardia", fotoKey: "x", entradaMs: ahora - 3600e3, dentro: true, salidaMs: null },
  v2: { visitanteId: "v2", sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", nombre: "Marta Proveedora", visitaA: "Administración", motivo: "proveedor", empresa: "Agua Pura", placas: "", guardiaNombre: "Gael Guardia", fotoKey: null, entradaMs: ahora - 2 * 3600e3, dentro: false, salidaMs: ahora - 3600e3 },
  v3: { visitanteId: "v3", sitioId: "siteB", sitioNombre: "Bodega Sur", supervisorUid: "sup2", nombre: "Visitante de otro sitio", visitaA: "X", motivo: "otro", empresa: "", placas: "", entradaMs: ahora - 3600e3, dentro: true, salidaMs: null },
};

store.panicoVista = {
  pn1: { panicoId: "pn1", sitioId: "siteB", sitioNombre: "Bodega Sur", supervisorUid: "sup2", guardiaUid: "g-G002", guardiaNombre: "Gema Guardia", estado: "atendida", tsMs: ahora - 20 * 3600e3, recibidoMs: ahora - 20 * 3600e3, lat: 29.05, lng: -110.9, atendidaPorNombre: "Saúl Supervisor", atendidaPorRol: "supervisor", atendidaMs: ahora - 20 * 3600e3 + 4 * 60e3, notaAtencion: "Falsa alarma, el guardia tocó el botón sin querer." },
};

store.offlineVista = {
  o1: { sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaNombre: "Gael Guardia", tipo: "entrada", tsMs: ahora - 50 * 60e3, horaDispositivoMs: ahora - 50 * 60e3, recibidoMs: ahora - 10 * 60e3, estadoRevision: "pendiente" },
  o2: { sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaNombre: "Gael Guardia", tipo: "rondin", tsMs: ahora - 30 * 60e3, horaDispositivoMs: ahora - 30 * 60e3, recibidoMs: ahora - 5 * 60e3, estadoRevision: "pendiente" },
  o3: { sitioId: "siteB", sitioNombre: "Bodega Sur", supervisorUid: "sup2", guardiaNombre: "Gema Guardia", tipo: "novedad", tsMs: ahora - 5 * 3600e3, horaDispositivoMs: ahora - 5 * 3600e3, recibidoMs: ahora - 4 * 3600e3, estadoRevision: "aceptado", revisionPorNombre: "Sara Supervisora" },
};

// ---- API mínima compatible con lo que importan las vistas ----
export const initializeApp = () => ({});
export const getFirestore = () => ({ __db: true });
export const collection = (_db, name) => ({ __col: name });
export const doc = (_db, col, id) => ({ __doc: [col, id] });
export const where = (campo, op, valor) => ({ k: "where", campo, op, valor });
export const orderBy = (campo, dir = "asc") => ({ k: "order", campo, dir });
export const limit = (n) => ({ k: "limit", n });
export const query = (col, ...cs) => ({ ...col, cs });
const snapDoc = (id, data) => ({ id, data: () => data, exists: () => Boolean(data) });

const sinRed = () => { if (window.__offline) throw Object.assign(new Error("offline"), { code: "unavailable" }); };
// Ayudante de las pruebas: agrega una alerta de pánico activa y avisa a los listeners
window.__panico = (o = {}) => { store.panicoVista = store.panicoVista || {}; const id = o.id || "px" + Math.random().toString(16).slice(2, 6); store.panicoVista[id] = { panicoId: id, sitioId: "siteA", sitioNombre: "Plaza Norte", supervisorUid: "sup1", guardiaUid: "g-G001", guardiaNombre: "Gael Guardia", estado: "activa", tsMs: Date.now(), recibidoMs: Date.now(), lat: 29.0731, lng: -110.9558, precisionM: 9, distanciaM: 24, ...o }; window.__tick(); return id; };

export async function getDoc(r) {
  sinRed();
  const [c, id] = r.__doc;
  if (ROL === "guardia" && c === "sitios" && !(store.usuarios[UID].sitiosAsignados || []).includes(id))
    throw Object.assign(new Error("permiso"), { code: "permission-denied" });
  return snapDoc(id, store[c]?.[id]);
}

// Escuchas en tiempo real simuladas. Imitan las reglas: un supervisor solo puede escuchar consultas filtradas por SU supervisorUid.
const PROTEGIDAS = ["panicoVista", "asistencias", "rondines", "incidenciasResumen", "visitantesVista", "offlineVista", "turnos"];
const subs = new Set();
export function onSnapshot(q, cb, err) {
  const s = { q, cb, err };
  subs.add(s);
  const run = () => {
    if (!subs.has(s)) return;
    const filtros = (q.cs || []).filter((c) => c.k === "where");
    const suyo = filtros.some((c) => c.campo === "supervisorUid" && c.op === "==" && c.valor === UID);
    if (ROL === "supervisor" && PROTEGIDAS.includes(q.__col) && !suyo) { window.__escuchasRechazadas = (window.__escuchasRechazadas || 0) + 1; if (err) err(Object.assign(new Error("permission-denied"), { code: "permission-denied" })); return; }
    if (ROL === "guardia") { if (err) err(Object.assign(new Error("permission-denied"), { code: "permission-denied" })); return; }
    const docs = consultar(q);
    window.__escuchas = (window.__escuchas || 0) + 1;
    cb({ docs: docs.map(({ id, d }) => snapDoc(id, d)), size: docs.length, empty: docs.length === 0, metadata: { fromCache: Boolean(window.__offline) } });
  };
  s.run = run;
  setTimeout(run, 0);
  return () => subs.delete(s);
}
window.__tick = () => subs.forEach((s) => s.run());
window.__suscripciones = () => subs.size;

function consultar(q) {
  let docs = Object.entries(store[q.__col] || {}).map(([id, d]) => ({ id, d }));
  for (const c of q.cs || []) {
    if (c.k === "where") docs = docs.filter(({ d }) => ({ "==": d[c.campo] === c.valor, ">=": d[c.campo] >= c.valor, "<": d[c.campo] < c.valor })[c.op]);
  }
  return docs;
}

export async function getDocs(q) {
  sinRed();
  let docs = Object.entries(store[q.__col] || {}).map(([id, d]) => ({ id, d }));
  for (const c of q.cs || []) {
    if (c.k === "where") docs = docs.filter(({ d }) => ({ "==": d[c.campo] === c.valor, ">=": d[c.campo] >= c.valor, "<": d[c.campo] < c.valor })[c.op]);
  }
  for (const c of q.cs || []) if (c.k === "order") docs.sort((a, b) => (a.d[c.campo] - b.d[c.campo]) * (c.dir === "desc" ? -1 : 1) || 0);
  const lim = (q.cs || []).find((c) => c.k === "limit");
  if (lim) docs = docs.slice(0, lim.n);
  return { docs: docs.map(({ id, d }) => snapDoc(id, d)), empty: docs.length === 0 };
}

// ---- Auth falsa: ya con sesión según ?rol= ----
const user = { uid: UID, getIdToken: async () => "fake-token", getIdTokenResult: async () => ({ claims: { rol: ROL } }) };
let cb = null;
const auth = { currentUser: user };
export const initializeAuth = () => auth;
export const indexedDBLocalPersistence = {};
export const browserLocalPersistence = {};
export const onAuthStateChanged = (_a, f) => { cb = f; setTimeout(() => f(p.get("anon") ? null : user), 50); return () => {}; };
export const signOut = async () => { window.__signOuts = (window.__signOuts || 0) + 1; auth.currentUser = null; if (cb) cb(null); };
export const signInWithCustomToken = async () => {};
export const signInWithEmailAndPassword = async () => {};

// ?demo=vivo: seis puestos con todos los estados (cubierto, pánico, descubierto, en rondín, alerta) para las capturas de «Operación en vivo»
if (p.get("demo") === "vivo") {
  const H = 3600e3, M = 60e3;
  Object.assign(store, { sitios: {}, turnos: {}, asistencias: {}, rondines: {}, incidenciasResumen: {}, visitantesVista: {}, panicoVista: {}, offlineVista: {} });
  const S = (id, nombre) => { store.sitios[id] = { nombre, cliente: "Demo", direccion: "", consignas: "", supervisorUid: "sup1", qrVersion: 1, radioM: 100, activo: true }; return id; };
  const T = (id, sitioId, nombre, guardiaUid, guardia, inicioHace, entradaMin) => {
    store.turnos[id] = { sitioId, sitioNombre: nombre, supervisorUid: "sup1", guardiaUid, inicioMs: ahora - inicioHace * H, finMs: ahora + (12 - inicioHace) * H, plantilla: "diurno", estado: "programado" };
    store.asistencias[id] = { turnoId: id, sitioId, sitioNombre: nombre, supervisorUid: "sup1", guardiaUid, guardiaNombre: guardia, inicioMs: ahora - inicioHace * H, finMs: ahora + (12 - inicioHace) * H, estado: entradaMin === null ? "por_marcar" : "en_turno", entradaMs: entradaMin === null ? null : ahora - inicioHace * H + entradaMin * M, salidaMs: null, retardo: false, falta: false, minutosExtra: 0, extraEstado: "ninguno", relevoAlerta: false, ajustes: 0 };
  };
  S("s1", "Plaza Comercial Norte"); T("v1", "s1", "Plaza Comercial Norte", "g1", "Juan Pérez", 3.6, 5);
  S("s2", "Torre Médica"); T("v2", "s2", "Torre Médica", "g2", "Carlos Díaz", 5, 4);
  S("s3", "Bodega Industrial Sur"); T("v3", "s3", "Bodega Industrial Sur", null, "", 0.4, null);
  S("s4", "Agencia Automotriz"); T("v4", "s4", "Agencia Automotriz", "g4", "Miguel Rojas", 2.7, 3);
  S("s5", "Residencial Los Álamos"); T("v5", "s5", "Residencial Los Álamos", "g5", "Luis Torres", 4.4, 6);
  S("s6", "Escuela Primaria"); T("v6", "s6", "Escuela Primaria", "g6", "Roberto Silva", 14.2, 5); store.asistencias.v6.relevoAlerta = true; store.asistencias.v6.finMs = ahora - 2.2 * H; store.turnos.v6.finMs = ahora - 2.2 * H;
  store.rondines = { r4: { fecha: new Date(ahora - 7 * 3600e3).toISOString().slice(0, 10), turnoId: "v4", sitioId: "s4", sitioNombre: "Agencia Automotriz", supervisorUid: "sup1", programadoMs: ahora - 20 * M, venceMs: ahora + 40 * M, estado: "en_curso", hechos: 2, total: 5 },
    r1: { fecha: new Date(ahora - 7 * 3600e3).toISOString().slice(0, 10), turnoId: "v1", sitioId: "s1", sitioNombre: "Plaza Comercial Norte", supervisorUid: "sup1", programadoMs: ahora - 2 * H, venceMs: ahora - H, estado: "completo", hechos: 6, total: 6, finalizadoMs: ahora - 62 * M } };
  store.panicoVista = { pn1: { panicoId: "pn1", sitioId: "s2", sitioNombre: "Torre Médica", supervisorUid: "sup1", guardiaUid: "g2", guardiaNombre: "Carlos Díaz", estado: "activa", tsMs: ahora - M, recibidoMs: ahora - M } };
  store.incidenciasResumen = { i1: { sitioId: "s1", sitioNombre: "Plaza Comercial Norte", supervisorUid: "sup1", guardiaUid: "g1", creadoMs: ahora - 7 * M, gravedad: "media", tipoNombre: "Puerta sin cerrar", estado: "abierta" } };
  store.visitantesVista = { vv1: { sitioId: "s5", sitioNombre: "Residencial Los Álamos", supervisorUid: "sup1", nombre: "Proveedor #458", entradaMs: ahora - 36 * M, dentro: true } };
  store.usuarios[UID] = { ...store.usuarios[UID] };
  if (p.get("sinpanico")) store.panicoVista = {}; // sin pánico activo: se ve el encabezado completo (con pánico, el aviso tapa la parte de arriba hasta atenderlo)
}

// ?demo=ronda2: datos de ejemplo de HOY para Asistencia e Incidencias (capturas y pruebas del rediseño; nunca toca producción)
if (p.get("demo") === "ronda2") {
  const H = 3600e3, M = 60e3;
  const d0 = new Date(ahora - 7 * H);
  const hoy0 = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth(), d0.getUTCDate()) + 7 * H;
  const fechaHoy = dia(hoy0 + H);
  Object.assign(store, { turnos: {}, asistencias: {}, incidenciasResumen: {} });
  const A = (id, sitioId, sitioNombre, guardiaNombre, ini, fin, extra) => {
    store.asistencias[id] = { turnoId: id, sitioId, sitioNombre, supervisorUid: sitioId === "siteA" ? "sup1" : "sup2", guardiaUid: "g-" + id, guardiaNombre, inicioMs: hoy0 + ini * H, finMs: hoy0 + fin * H, fecha: fechaHoy,
      estado: "por_marcar", entradaMs: null, salidaMs: null, retardo: false, falta: false, minutosExtra: 0, extraEstado: "ninguno", relevoAlerta: false, ajustes: 0, ...extra };
  };
  A("a1", "siteA", "Plaza Norte", "Gael Guardia", 0, 8, { estado: "cumplido", entradaMs: hoy0 - 2 * M, salidaMs: hoy0 + 8 * H + 3 * M, fotoEntrada: true, fotoSalida: true, entradaDistanciaM: 12, entradaPrecisionM: 9, notasEntrega: "Portón 2 con falla." });
  A("a2", "siteA", "Plaza Norte", "Luis Ortega", 8, 16, { estado: "en_turno", entradaMs: hoy0 + 8 * H + 18 * M, retardo: true, retardoMin: 18, fotoEntrada: true, entradaDistanciaM: 20, entradaPrecisionM: 11 });
  A("a3", "siteA", "Plaza Norte", "Iván Duarte", 16, 24, {});
  A("a4", "siteB", "Bodega Sur", "Gema Guardia", 0, 8, { estado: "falta", falta: true, motivoFalta: "sin_entrada" });
  A("a5", "siteB", "Bodega Sur", "Rosa Medina", 8, 16, { estado: "en_turno", entradaMs: hoy0 + 8 * H - 4 * M, fotoEntrada: true, minutosExtra: 0 });
  A("a6", "siteB", "Bodega Sur", "Marta Soto", 16, 24, { estado: "programado" });
  const I = (id, sitioId, sitioNombre, guardiaNombre, tipoNombre, gravedad, estado, horas, descripcion, extra) => {
    store.incidenciasResumen[id] = { incidenciaId: id, sitioId, sitioNombre, supervisorUid: sitioId === "siteA" ? "sup1" : "sup2", guardiaUid: "g-" + id, guardiaNombre, tipoId: id, tipoNombre, gravedad, descripcion, creadoMs: ahora - horas * H,
      nFotos: 0, estado, alta: gravedad === "alta", seguimientos: [], ...extra };
  };
  I("n1", "siteA", "Plaza Norte", "Gael Guardia", "Robo", "alta", "abierta", 2, "Candado forzado en el portón principal.", { distanciaM: 14, nFotos: 2 });
  I("n2", "siteA", "Plaza Norte", "Luis Ortega", "Falla eléctrica", "baja", "en_atencion", 5, "Luminaria del pasillo apagada.", { seguimientos: [{ tipo: "estado", estadoNuevo: "en_atencion", texto: "Se avisó a mantenimiento.", autorNombre: "Sara Supervisora", autorRol: "supervisor", tsMs: ahora - 4 * H }] });
  I("n3", "siteB", "Bodega Sur", "Rosa Medina", "Puerta o acceso abierto", "media", "abierta", 8, "Puerta lateral abierta durante el rondín; se cerró y se avisó al supervisor.", {});
  I("n4", "siteB", "Bodega Sur", "Gema Guardia", "Persona sospechosa", "alta", "cerrada", 30, "Persona merodeando en el estacionamiento; se retiró al llegar la patrulla.", { seguimientos: [{ tipo: "comentario", texto: "Se revisaron las cámaras.", autorNombre: "Saúl Supervisor", autorRol: "supervisor", tsMs: ahora - 28 * H }, { tipo: "estado", estadoNuevo: "cerrada", texto: "Sin novedad.", autorNombre: "Saúl Supervisor", autorRol: "supervisor", tsMs: ahora - 26 * H }] });
  I("n5", "siteA", "Plaza Norte", "Iván Duarte", "Otro", "media", "cerrada", 50, "Alarma activada por error.", {});
}
