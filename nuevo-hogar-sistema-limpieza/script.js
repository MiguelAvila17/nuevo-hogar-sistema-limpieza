const quoteForm = document.getElementById("quoteForm");
const resultado = document.getElementById("resultado");
const printQuote = document.getElementById("printQuote");
let ultimaCotizacion = null;

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const tipo = document.getElementById("tipo").value;
  const propiedad = document.getElementById("propiedad").value;
  const metros = Number(document.getElementById("metros").value);
  const ventanas = document.getElementById("ventanas").checked;
  const alfombras = document.getElementById("alfombras").checked;

  if (!Number.isFinite(metros) || metros <= 0) {
    resultado.textContent = "Ingresa una cantidad válida de metros cuadrados.";
    return;
  }

  // Tarifas demostrativas para el prototipo; pueden modificarse.
  const tarifas = { hogar: 18, oficina: 22, local: 25 };
  const nombres = { hogar: "Limpieza de hogar", oficina: "Limpieza de oficina", local: "Limpieza de local comercial" };
  const base = metros * tarifas[tipo];
  const extras = (ventanas ? 150 : 0) + (alfombras ? 200 : 0);
  const total = base + extras;

  ultimaCotizacion = { tipo: nombres[tipo], propiedad, metros, base, extras, total, ventanas, alfombras };
  resultado.innerHTML = `
    <span>Cotización aproximada</span>
    <strong>${formatoMoneda(total)}</strong>
    <div>${nombres[tipo]} · ${metros} m²</div>
    <div>Servicio base: ${formatoMoneda(base)}</div>
    <div>Adicionales: ${formatoMoneda(extras)}</div>
    <small>Precio demostrativo sujeto a confirmación.</small>`;
  printQuote.classList.remove("hidden");
});

function formatoMoneda(cantidad) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cantidad);
}

printQuote.addEventListener("click", () => {
  if (!ultimaCotizacion) return;
  window.print();
});

const dialog = document.getElementById("loginDialog");
document.getElementById("loginOpen").addEventListener("click", () => dialog.showModal());
document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("loginMessage").textContent =
    "Este prototipo todavía no cuenta con autenticación conectada a una base de datos.";
});
