// Aquí se guarda todo, como si fuera la base de datos
const CLAVES = {
  usuarios: "nh_usuarios",
  sesion: "nh_sesion",
  cotizaciones: "nh_cotizaciones",
  personal: "nh_personal",
};

// Leer y guardar en el navegador
function leer(clave, porDefecto) {
  try {
    const dato = localStorage.getItem(clave);
    return dato ? JSON.parse(dato) : porDefecto;
  } catch (error) {
    return porDefecto;
  }
}

function guardar(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

function formatoMoneda(cantidad) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cantidad);
}

function fechaHoy() {
  return new Date().toISOString().slice(0, 10);
}

// Datos de ejemplo pa que no arranque vacío
function inicializarDatos() {
  if (!localStorage.getItem(CLAVES.usuarios)) {
    guardar(CLAVES.usuarios, [
      { email: "admin@nuevohogar.com", password: "admin123", nombre: "Administrador", rol: "admin" },
    ]);
  }
  if (!localStorage.getItem(CLAVES.personal)) {
    guardar(CLAVES.personal, [
      { id: 1, nombre: "Juan Pérez", rol: "Limpiador(a)", estado: "Disponible" },
      { id: 2, nombre: "Héctor López", rol: "Limpiador(a)", estado: "Disponible" },
      { id: 3, nombre: "Cristhian Cota", rol: "Supervisor(a)", estado: "Inactivo" },
    ]);
  }
  if (!localStorage.getItem(CLAVES.cotizaciones)) {
    guardar(CLAVES.cotizaciones, [
      { id: 101, correo: "maria@ejemplo.com", nombre: "María Ruiz", tipo: "Limpieza de hogar", metros: 90, extras: 0, total: 1620, fecha: "2026-11-10" },
      { id: 102, correo: "carlos@ejemplo.com", nombre: "Carlos Sáenz", tipo: "Limpieza de oficina", metros: 150, extras: 150, total: 3450, fecha: "2026-11-12" },
    ]);
  }
}

// Quién tiene la sesión abierta
function sesionActual() {
  const correo = localStorage.getItem(CLAVES.sesion);
  if (!correo) return null;
  return leer(CLAVES.usuarios, []).find((u) => u.email === correo) || null;
}

function iniciarSesion(correo) {
  localStorage.setItem(CLAVES.sesion, correo);
}

function cerrarSesion() {
  localStorage.removeItem(CLAVES.sesion);
  renderTodo();
}

// Arma la barra de arriba y muestra u oculta secciones según quién entró
function renderTodo() {
  const usuario = sesionActual();
  const slot = document.getElementById("authSlot");
  const navPanel = document.getElementById("navPanel");
  const seccionHistorial = document.getElementById("historial");
  const seccionPanel = document.getElementById("panel");

  if (usuario) {
    slot.innerHTML = `<span class="user-chip">👤 ${usuario.nombre}</span>
      <button class="btn btn-outline" id="logoutBtn">Salir</button>`;
    document.getElementById("logoutBtn").addEventListener("click", cerrarSesion);
  } else {
    slot.innerHTML = `<button class="btn btn-outline" id="loginOpen">Iniciar sesión</button>`;
    document.getElementById("loginOpen").addEventListener("click", abrirLogin);
  }

  const esAdmin = usuario && usuario.rol === "admin";
  navPanel.classList.toggle("hidden", !esAdmin);
  seccionHistorial.classList.toggle("hidden", !usuario);
  seccionPanel.classList.toggle("hidden", !esAdmin);

  renderPersonalPublico();
  if (usuario) renderHistorial();
  if (esAdmin) renderPanel();
}

// Personal que ve el cliente
function iniciales(nombre) {
  return nombre.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function renderPersonalPublico() {
  const lista = document.getElementById("staffList");
  const personal = leer(CLAVES.personal, []);
  lista.innerHTML = personal.map((p) => {
    const clase = p.estado === "Disponible" ? "available" : "inactive";
    return `<article class="staff-card">
      <div class="avatar">${iniciales(p.nombre)}</div>
      <div><strong>${p.nombre}</strong><span class="status ${clase}">${p.estado} · ${p.rol}</span></div>
    </article>`;
  }).join("");
}

// Cotizaciones del usuario que está dentro
function renderHistorial() {
  const usuario = sesionActual();
  const contenedor = document.getElementById("historyList");
  if (!usuario) return;
  const mias = leer(CLAVES.cotizaciones, []).filter((c) => c.correo === usuario.email);
  if (!mias.length) {
    contenedor.innerHTML = `<p class="empty-note">Aún no has guardado cotizaciones. Calcula una y se guardará aquí.</p>`;
    return;
  }
  contenedor.innerHTML = mias.map((c) => `
    <article class="history-item">
      <div>
        <strong>${c.tipo}</strong>
        <span>${c.metros} m² · ${c.fecha}</span>
      </div>
      <div class="history-total">${formatoMoneda(c.total)}</div>
    </article>`).join("");
}

// Panel del admin: números, cotizaciones y empleados
function renderPanel() {
  const cotizaciones = leer(CLAVES.cotizaciones, []);
  const personal = leer(CLAVES.personal, []);
  const ingresos = cotizaciones.reduce((suma, c) => suma + c.total, 0);
  const activos = personal.filter((p) => p.estado === "Disponible").length;

  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card"><span>Cotizaciones</span><strong>${cotizaciones.length}</strong></div>
    <div class="stat-card"><span>Ingresos estimados</span><strong>${formatoMoneda(ingresos)}</strong></div>
    <div class="stat-card"><span>Personal activo</span><strong>${activos} / ${personal.length}</strong></div>`;

  const tbody = document.querySelector("#adminQuotes tbody");
  tbody.innerHTML = cotizaciones.map((c) => `
    <tr><td>${c.nombre}</td><td>${c.tipo}</td><td>${c.metros}</td>
    <td>${formatoMoneda(c.total)}</td><td>${c.fecha}</td></tr>`).join("");

  document.getElementById("staffAdminList").innerHTML = personal.map((p) => `
    <div class="staff-admin-item">
      <div><strong>${p.nombre}</strong><span>${p.rol} · ${p.estado}</span></div>
      <div class="staff-admin-actions">
        <button class="btn btn-mini" data-toggle="${p.id}">${p.estado === "Disponible" ? "Desactivar" : "Activar"}</button>
        <button class="btn btn-mini danger" data-delete="${p.id}">Eliminar</button>
      </div>
    </div>`).join("");

  document.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => cambiarEstadoPersonal(Number(btn.dataset.toggle)));
  });
  document.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => eliminarPersonal(Number(btn.dataset.delete)));
  });
}

function cambiarEstadoPersonal(id) {
  const personal = leer(CLAVES.personal, []);
  const persona = personal.find((p) => p.id === id);
  if (persona) persona.estado = persona.estado === "Disponible" ? "Inactivo" : "Disponible";
  guardar(CLAVES.personal, personal);
  renderTodo();
}

function eliminarPersonal(id) {
  const personal = leer(CLAVES.personal, []).filter((p) => p.id !== id);
  guardar(CLAVES.personal, personal);
  renderTodo();
}

document.getElementById("staffForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const nombre = document.getElementById("staffName").value.trim();
  if (!nombre) return;
  const personal = leer(CLAVES.personal, []);
  personal.push({
    id: Date.now(),
    nombre,
    rol: document.getElementById("staffRole").value,
    estado: "Disponible",
  });
  guardar(CLAVES.personal, personal);
  event.target.reset();
  renderTodo();
});

// Calculadora de presupuesto
const quoteForm = document.getElementById("quoteForm");
const resultado = document.getElementById("resultado");
const printQuote = document.getElementById("printQuote");
let ultimaCotizacion = null;

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const cliente = document.getElementById("cliente").value.trim();
  const emailCliente = document.getElementById("emailCliente").value.trim();
  const telefonoCliente = document.getElementById("telefonoCliente").value.trim();
  const tipo = document.getElementById("tipo").value;
  const propiedad = document.getElementById("propiedad").value;
  const metros = Number(document.getElementById("metros").value);
  const ventanas = document.getElementById("ventanas").checked;
  const alfombras = document.getElementById("alfombras").checked;

  if (!Number.isFinite(metros) || metros <= 0) {
    resultado.textContent = "Ingresa una cantidad válida de metros cuadrados.";
    return;
  }

  // Precios de prueba, se pueden mover
  const tarifas = { hogar: 18, oficina: 22, local: 25 };
  const nombres = { hogar: "Limpieza de hogar", oficina: "Limpieza de oficina", local: "Limpieza de local comercial" };
  const tarifa = tarifas[tipo];
  const base = metros * tarifa;
  const extras = (ventanas ? 150 : 0) + (alfombras ? 200 : 0);
  const subtotal = base + extras;
  const descuento = subtotal * 0.10;
  const total = subtotal - descuento;

  ultimaCotizacion = {
    cliente, emailCliente, telefonoCliente,
    tipo: nombres[tipo], tarifa, propiedad, metros, base, extras, ventanas, alfombras,
    subtotal, descuento, total,
  };

  const usuario = sesionActual();
  let aviso = "";
  if (usuario) {
    const cotizaciones = leer(CLAVES.cotizaciones, []);
    cotizaciones.unshift({
      id: Date.now(),
      correo: usuario.email,
      nombre: cliente,
      tipo: nombres[tipo],
      metros,
      extras,
      total,
      fecha: fechaHoy(),
    });
    guardar(CLAVES.cotizaciones, cotizaciones);
    renderHistorial();
    if (usuario.rol === "admin") renderPanel();
    aviso = "<small>Cotización guardada en tu historial.</small>";
  } else {
    aviso = "<small>Inicia sesión para guardar esta cotización en tu historial.</small>";
  }

  resultado.innerHTML = `
    <span>Cotización aproximada</span>
    <strong>${formatoMoneda(total)}</strong>
    <div>${nombres[tipo]} · ${metros} m²</div>
    <div>Servicio base: ${formatoMoneda(base)}</div>
    <div>Adicionales: ${formatoMoneda(extras)}</div>
    <div>Subtotal: ${formatoMoneda(subtotal)}</div>
    <div>Descuento 10%: -${formatoMoneda(descuento)}</div>
    ${aviso}`;
  printQuote.classList.remove("hidden");
});

printQuote.addEventListener("click", () => {
  if (!ultimaCotizacion) return;
  construirDocumentoImprimible(ultimaCotizacion);
  window.print();
});

// Arma la hoja de cotización con el formato de la imagen
function construirDocumentoImprimible(c) {
  const items = [`<tr><td>${c.tipo}</td><td>${c.metros}</td><td>${formatoMoneda(c.tarifa)}</td><td>${formatoMoneda(c.base)}</td></tr>`];
  if (c.ventanas) items.push(`<tr><td>Limpieza de ventanas</td><td>1</td><td>${formatoMoneda(150)}</td><td>${formatoMoneda(150)}</td></tr>`);
  if (c.alfombras) items.push(`<tr><td>Limpieza de alfombras</td><td>1</td><td>${formatoMoneda(200)}</td><td>${formatoMoneda(200)}</td></tr>`);

  const fecha = new Date().toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });

  document.getElementById("printDocument").innerHTML = `
    <div class="doc-page">
      <div class="doc-header">
        <div class="doc-brand">
          <svg class="doc-logo" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 5 C55 30 75 45 75 70 C75 80 65 85 50 85 C35 85 25 80 25 70 C25 45 45 30 50 5 Z" fill="#9aa6a0"/>
            <path d="M50 5 C45 30 25 45 25 70 C25 80 35 85 50 85 Z" fill="#71817c"/>
            <path d="M50 15 C53 30 65 42 65 62 C65 70 59 75 50 75 C41 75 35 70 35 62 C35 42 47 30 50 15 Z" fill="#b8c2bd"/>
            <path d="M50 15 C47 30 35 42 35 62 C35 70 41 75 50 75 Z" fill="#9aa6a0"/>
            <path d="M50 25 C52 38 58 47 58 58 C58 63 54 67 50 67 C46 67 42 63 42 58 C42 47 48 38 50 25 Z" fill="#cfd6d2"/>
          </svg>
          <div><h1>NUEVO HOGAR</h1><p>Servicios de limpieza</p></div>
        </div>
        <div class="doc-date">${fecha}</div>
      </div>

      <div class="doc-client">
        <h2>${c.cliente}</h2>
        <p>${c.emailCliente}</p>
        <p>${c.telefonoCliente}</p>
      </div>

      <table class="doc-table">
        <thead><tr><th>Descripción</th><th>Cantidad</th><th>Und</th><th>Total</th></tr></thead>
        <tbody>${items.join("")}</tbody>
      </table>

      <div class="doc-summary">
        <div><span>SUBTOTAL:</span><strong>${formatoMoneda(c.subtotal)}</strong></div>
        <div><span>DESCUENTO 10%</span><strong>${formatoMoneda(c.descuento)}</strong></div>
        <div class="doc-total"><span>TOTAL:</span><strong>${formatoMoneda(c.total)}</strong></div>
      </div>

      <div class="doc-footer-area">
        <div class="doc-note">
          <h3>Nota:</h3>
          <p>La cotización es válida por 7 días. La fecha de ejecución del servicio se coordinará según disponibilidad.</p>
        </div>
        <div class="doc-signature">
          <div class="doc-sign-line"></div>
          <p>Nombre y firma</p>
        </div>
      </div>

      <div class="doc-contact">
        <span>📞 (668) 123-4567</span>
        <span>✉ contacto@nuevohogar.com</span>
        <span>◎ @nuevohogar</span>
      </div>
    </div>`;
}

// Login y registro
const dialog = document.getElementById("loginDialog");
const loginForm = document.getElementById("loginForm");
let modoAuth = "login";

function abrirLogin() {
  cambiarModoAuth("login");
  dialog.showModal();
}

function cambiarModoAuth(modo) {
  modoAuth = modo;
  const esRegistro = modo === "register";
  document.getElementById("authTitle").textContent = esRegistro ? "Crear cuenta" : "Iniciar sesión";
  document.getElementById("authSubmit").textContent = esRegistro ? "Registrarme" : "Entrar";
  document.getElementById("password2Label").classList.toggle("hidden", !esRegistro);
  document.getElementById("password2").classList.toggle("hidden", !esRegistro);
  document.getElementById("loginMessage").textContent = esRegistro
    ? "Crea una cuenta de cliente para guardar tus cotizaciones."
    : "Cuenta de administrador de prueba: admin@nuevohogar.com / admin123";
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === modo);
  });
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => cambiarModoAuth(tab.dataset.tab));
});

document.getElementById("loginClose").addEventListener("click", () => dialog.close());

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const correo = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const mensaje = document.getElementById("loginMessage");
  const usuarios = leer(CLAVES.usuarios, []);

  if (modoAuth === "register") {
    const password2 = document.getElementById("password2").value;
    if (password !== password2) {
      mensaje.textContent = "Las contraseñas no coinciden.";
      return;
    }
    if (usuarios.some((u) => u.email === correo)) {
      mensaje.textContent = "Ese correo ya está registrado. Inicia sesión.";
      return;
    }
    usuarios.push({ email: correo, password, nombre: correo.split("@")[0], rol: "cliente" });
    guardar(CLAVES.usuarios, usuarios);
    iniciarSesion(correo);
  } else {
    const usuario = usuarios.find((u) => u.email === correo && u.password === password);
    if (!usuario) {
      mensaje.textContent = "Correo o contraseña incorrectos.";
      return;
    }
    iniciarSesion(correo);
  }

  loginForm.reset();
  dialog.close();
  renderTodo();
});

// Arrancamos
inicializarDatos();
renderTodo();
