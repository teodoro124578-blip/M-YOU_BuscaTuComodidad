// =========================
// URLS
// =========================
const API_URL = "https://script.google.com/macros/s/AKfycbyLM82xZPvEFLRSMj1DwGuOxN4tHNpOrASMJHLRAUCSejChXK8Pw2AtW6ENQmDJ2IHlOA/exec"; // login/registro
const API_PEDIDOS = "https://script.google.com/macros/s/AKfycbyRoPzcHZVxBjI14BEb7EAt-lys9Y-YePwHiNP0Jh5vS_XLMnDcF13YBELIcOUTpbf7tg/exec"; // pedidos
const WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxyYDYl0iN40fbvoBXjSviuAf1P62Cv23TmtG0NDNS_IGjdwb0NW9R40AcmuRLbyEiuHQ/exec"; // subir imagen
const URL_APPS_SCRIPT =
"https://script.google.com/macros/s/AKfycbz-yPwu0eaHgbx030J1RGEEPpxV21ysj9jjHwTQue91LQ0dIWyizmq0cGKK7I_2zwM4KQ/exec"; // Mirar Pedidos


// =========================
// DATOS DEL USUARIO
// =========================
let usuarioActual = { id:null, nombre:null, usuario:null };

// =========================
// MOSTRAR / OCULTAR FORMULARIOS
// =========================
function mostrarRegistro(){
  document.getElementById("login-form").classList.add("hidden");
  document.getElementById("registro-form").classList.remove("hidden");
}

function mostrarLogin(){
  document.getElementById("registro-form").classList.add("hidden");
  document.getElementById("login-form").classList.remove("hidden");
}

// =========================
// MOSTRAR CONTRASEÑA
// =========================
function togglePassword(id){
  const input = document.getElementById(id);
  input.type = input.type === "password" ? "text" : "password";
}

// =========================
// LOGIN
// =========================
function login(){
  fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({
      action: "login",
      usuario: document.getElementById("login-usuario").value,
      clave: document.getElementById("login-clave").value
    })
  })
  .then(r => r.json())
  .then(res => {
    if(!res.ok){
      alert(res.mensaje);
      return;
    }

    usuarioActual = res.usuario;
    document.getElementById("bienvenida").innerText = "Bienvenida, " + usuarioActual.nombre;

    document.getElementById("auth").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
  });
}

// =========================
// REGISTRO
// =========================
function registrar(){
  fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({
      action: "registro",
      usuario: document.getElementById("reg-usuario").value,
      clave: document.getElementById("reg-clave").value,
      nombre: document.getElementById("reg-nombre").value,
      email: document.getElementById("reg-email").value
    })
  })
  .then(r => r.json())
  .then(res => alert(res.mensaje));
}

// =========================
// SIDEBAR
// =========================
function toggleMenu(){
  document.getElementById("sidebar").classList.toggle("open");
}

function cambiarSeccion(nombre){
  document.getElementById("titulo-seccion").innerText = "Bienvenida a " + nombre;

  // Ocultar todas las secciones de contenido
  document.querySelectorAll('.contenido > div[id^="seccion-"]').forEach(div => div.classList.add("hidden"));

  // Mostrar solo la sección seleccionada
  switch(nombre) {

case "Solicitar Arreglo":
  document.getElementById("seccion-solicitar-arreglo").classList.remove("hidden");

  const nombreInput = document.getElementById("nombre_cliente");
  nombreInput.value = usuarioActual.nombre;

  // Evita que el usuario pueda escribir
  nombreInput.setAttribute("readonly", true);
  nombreInput.addEventListener("keydown", function(e) { e.preventDefault(); });

  // --- Establecer fecha mínima a hoy ---
  const fechaInput = document.getElementById("fecha_inicio");
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  fechaInput.min = `${yyyy}-${mm}-${dd}`;
  // Opcional: si no hay fecha seleccionada, poner hoy por defecto
  if (!fechaInput.value) fechaInput.value = `${yyyy}-${mm}-${dd}`;

break;

case "Mis Arreglos":
  document.getElementById("seccion-mis-arreglos").classList.remove("hidden");

  const nombreMisArreglos = document.getElementById("nombre");
  nombreMisArreglos.value = usuarioActual.nombre; // coloca nombre fijo
  nombreMisArreglos.setAttribute("readonly", true); // no editable
  nombreMisArreglos.style.backgroundColor = "#f0f0f0"; // opcional visual

  break;

    case "Promociones":
      document.getElementById("seccion-promociones").classList.remove("hidden");
      cargarPromociones(); 
      break;

case "Novedades":
  document.getElementById("seccion-novedades").classList.remove("hidden");
  cargarNovedades();
  break;

  }

  toggleMenu();
}

function cerrarSesion(){
  usuarioActual = { id:null, nombre:null, usuario:null };

  document.getElementById("app").classList.add("hidden");
  document.getElementById("auth").classList.remove("hidden");

  document.getElementById("sidebar").classList.remove("open");
}

// =========================
// CÓDIGO #2: Registrar pedido y subir imagen (ARREGLADO + Mis Arreglos automático)
// =========================
const tipoArregloContainer = document.getElementById("tipo_arreglo_container");
const btnRegistrar = document.getElementById("btnRegistrar");
const resultadosMisArreglos = document.getElementById("resultadosMisArreglos"); // para sección Mis Arreglos
const resultados = document.getElementById("resultados"); // para registrar pedido

// --- CONSULTAR MIS ARREGLOS ---
function consultar() {
  const nombre = document.getElementById("nombre").value.trim();
  if (!nombre) {
    alert("Nombre vacío");
    return;
  }

  resultadosMisArreglos.innerHTML = "<p>Consultando...</p>";

  // Usamos JSONP para mantener la velocidad y compatibilidad
  const script = document.createElement("script");
  script.src = URL_APPS_SCRIPT +
    "?nombre=" + encodeURIComponent(nombre) +
    "&callback=procesarPedidos";
  document.body.appendChild(script);
}

function procesarPedidos(data) {
  resultadosMisArreglos.innerHTML = "";

  if (!data.ok || data.pedidos.length === 0) {
    resultadosMisArreglos.innerHTML = "<p>❌ No se encontraron pedidos con ese nombre.</p>";
    return;
  }

  data.pedidos.forEach(p => {
    const fecha = new Date(p.FechaDeArreglo);
    fecha.setDate(fecha.getDate() + 1);
    const fechaEntrega = fecha.toISOString().split("T")[0];

    const imgLink = p.linkDrive.replace("/view", "/preview");

    resultadosMisArreglos.innerHTML += `
      <div class="resultado">
        <p><b>ID Pedido:</b> ${p.id_pedido}</p>
        <p><b>Fecha de entrega:</b> ${fechaEntrega}</p>
        <p><b>Estado:</b> ${p.estado}</p>
        <iframe src="${imgLink}" width="100%" height="400"></iframe>
        <hr>
      </div>
    `;
  });
}

// --- FUNCIONES AUXILIARES ---
function agregarArreglo(valor = "") {
  const div = document.createElement("div");
  div.className = "arreglo";
  div.innerHTML = `<input type="text" placeholder="Ej: chaqueta" value="${valor}">
                   <button type="button" onclick="eliminarArreglo(this)">X</button>`;
  tipoArregloContainer.appendChild(div);
}

function eliminarArreglo(btn) {
  tipoArregloContainer.removeChild(btn.parentNode);
}

function mostrarDireccion() {
  const tipo = document.getElementById("tipo_entrega").value;
  document.getElementById("direccion_container").style.display = tipo === "Casa" ? "block" : "none";
}

function actualizarFechaPrevia() {
  const fechaInicio = document.getElementById("fecha_inicio").value;
  const urgencia = document.getElementById("urgencia").value;
  const contenedor = document.getElementById("fecha_previa");

  if (!fechaInicio) {
    contenedor.innerText = "";
    return;
  }

  let diasSumar = urgencia === "Urgente" ? 3 : urgencia === "Moderado" ? 6 : 9;

  const fecha = new Date(fechaInicio);
  fecha.setDate(fecha.getDate() + diasSumar + 1);

  const yyyy = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');

  let mensajeCosto = "";

if (urgencia === "Urgente") {
  mensajeCosto = "Recuerda que el servicio urgente tiene un costo adicional de $2.000 por prenda.";
} else if (urgencia === "Moderado") {
  mensajeCosto = "Recuerda que el servicio moderado tiene un costo adicional de $1.000 por prenda.";
} else {
  mensajeCosto = "El servicio normal no tiene costo adicional por prenda.";
}

contenedor.innerHTML = `
  Tu prenda estaría lista para: <b>${yyyy}-${mm}-${dd}</b><br>
  <span style="font-size:13px;">${mensajeCosto}</span>
`;

}

// --- REGISTRAR PEDIDO Y SUBIR IMAGEN ---
async function registrarYSubir() {
  btnRegistrar.disabled = true;
  resultados.textContent = "⏳ Procesando registro de pedido...";

  try {
    const nombreCliente = document.getElementById("nombre_cliente").value;
    const telefono = document.getElementById("telefono").value;
    const tipoEntrega = document.getElementById("tipo_entrega").value;
    const direccion = document.getElementById("direccion").value;
    const fechaInicio = document.getElementById("fecha_inicio").value;
    const urgencia = document.getElementById("urgencia").value;

    const arrInputs = tipoArregloContainer.querySelectorAll("input");
    if (arrInputs.length === 0) {
      alert("Agrega al menos una prenda");
      btnRegistrar.disabled = false;
      return;
    }

    const tipoArreglo = Array.from(arrInputs).map(i => i.value.trim()).filter(v => v.length > 0).join("||");
    const cantidadArreglos = arrInputs.length;

    let diasSumar = urgencia === "Urgente" ? 3 : urgencia === "Moderado" ? 6 : 9;
    const fechaConsulta = new Date(fechaInicio);
    fechaConsulta.setDate(fechaConsulta.getDate() + diasSumar);

    const yyyyC = fechaConsulta.getFullYear();
    const mmC = String(fechaConsulta.getMonth() + 1).padStart(2, '0');
    const ddC = String(fechaConsulta.getDate()).padStart(2, '0');
    const fechaConsultaStr = `${yyyyC}-${mmC}-${ddC}`;

    const resDisponibilidad = await fetch(`${API_PEDIDOS}?action=check_disponibilidad&fecha=${fechaConsultaStr}`);
    const disponibilidad = await resDisponibilidad.json();

    if (disponibilidad.cantidad < cantidadArreglos) {
      resultados.textContent = `⚠ No hay cupo suficiente para ${cantidadArreglos} arreglos.\nCupos disponibles: ${disponibilidad.cantidad}`;
      btnRegistrar.disabled = false;
      return;
    }

    const resId = await fetch(`${API_PEDIDOS}?action=get_last_id`);
    const lastId = await resId.json();
    const idPedido = lastId.last_id + 1;

    const params = new URLSearchParams({
      action: "add_pedido",
      id_pedido: idPedido,
      nombre: nombreCliente,
      tipo_arreglo: tipoArreglo,
      telefono,
      urgencia,
      tipo_entrega: tipoEntrega,
      direccion: tipoEntrega === "Casa" ? direccion : "",
      EntregaLocal: fechaInicio,
      FechaDeArreglo: fechaConsultaStr,
      cantidad: cantidadArreglos
    });

    const resAdd = await fetch(`${API_PEDIDOS}?${params.toString()}`);
    const dataAdd = await resAdd.json();

    if (!dataAdd.ok) {
      resultados.textContent = `⚠ ${dataAdd.mensaje}` + (dataAdd.disponibles !== undefined ? `\nCupos disponibles: ${dataAdd.disponibles}` : "");
      btnRegistrar.disabled = false;
      return;
    }

    const fileInput = document.getElementById("fileInput");

    // --- FOTO OBLIGATORIA ---
    if (!fileInput.files[0]) {
      resultados.textContent = "⚠ Debes seleccionar una imagen para continuar.";
      btnRegistrar.disabled = false;
      return;
    }

    const file = fileInput.files[0];

    // --- VALIDAR QUE SEA IMAGEN ---
    if (!file.type.startsWith("image/")) {
      resultados.textContent = "⚠ Solo se permiten imágenes (JPG, PNG, GIF, etc.)";
      btnRegistrar.disabled = false;
      return;
    }

    resultados.textContent = "✅ Pedido registrado correctamente.\n⏳ Subiendo imagen...";

    const reader = new FileReader();
    reader.onload = async function(e) {
      const base64 = e.target.result.split(",")[1];
      const data = new URLSearchParams();
      data.append("idPedido", idPedido);
      data.append("file", base64);
      data.append("mimeType", file.type);

try {
 const resp = await fetch(WEBAPP_URL, { method: "POST", body: data });
const text = await resp.text();

resultados.innerHTML = `
  ✅ <b>Pedido registrado correctamente</b><br>
  ${text}<br><br>
  <span style="font-size:13px;">
    Podrás registrar otro pedido en <b>3 segundos</b>...
  </span>
`;

// ⛔ sigue bloqueado
btnRegistrar.disabled = true;

// ⏳ delay controlado
setTimeout(() => {
  btnRegistrar.disabled = false;
  resultados.innerHTML += `<br><br>✔ Ya puedes registrar otro pedido.`;
}, 3000);
  
} catch (err) {

        resultados.textContent = "⚠ Pedido registrado, pero error al subir imagen: " + err.message;
        btnRegistrar.disabled = false;
      }
    };
    reader.readAsDataURL(file);

  } catch (err) {
    resultados.textContent = "Error general: " + err.message;
    btnRegistrar.disabled = false;
  }
}

// =========================
// PROMOCIONES (CARGA BAJO DEMANDA)
// =========================

const API_PROMOS =
  "https://script.google.com/macros/s/AKfycbz0-a_AbGs91FIbvJptbdUI5eHsNIH5DNZlioIMrJS68bRY-XWUkF9QsU6zKA7nnxzliw/exec";

let promocionesCargadas = false;

function cargarPromociones() {
  if (promocionesCargadas) return; // evita duplicados

  const container = document.getElementById("promos");
  if (!container) return;

  container.innerHTML = "<p>Cargando promociones...</p>";

  fetch(API_PROMOS)
    .then(r => r.json())
    .then(data => {
      container.innerHTML = "";
      renderPromociones(data);
      promocionesCargadas = true;
    })
    .catch(err => {
      container.innerHTML = "⚠ Error al cargar promociones";
      console.error(err);
    });
}

function renderPromociones(promos) {
  const container = document.getElementById("promos");

  promos.forEach(promo => {
    const raw = promo.imagenes || "";
    const urls = raw.split(";").map(x => x.trim()).filter(Boolean);

    const images = urls.map(u => {
      const id = u.match(/\/d\/([^/]+)/)?.[1];
      return `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;
    });

    let index = 0;
    const finalPrice =
      promo.precio - (promo.precio * promo.promocion / 100);

    const descItems = promo.descripcion
      .split(";")
      .map(t => t.trim())
      .filter(Boolean)
      .map(t => `<li>${t}</li>`)
      .join("");

    const card = document.createElement("div");
    card.className = "promo";

    card.innerHTML = `
      <h2>${promo.titulo}</h2>

      <div class="slider">
        <button class="prev">‹</button>
        <img src="${images[0] || ""}">
        <button class="next">›</button>
      </div>

      <div class="info">${promo.informacion}</div>

      <ol class="desc">
        ${descItems}
      </ol>

      <div class="price">
        <span class="old">$${promo.precio}</span>
        <span class="badge">-${promo.promocion}%</span>
        <div class="final">$${finalPrice}</div>
      </div>
    `;

    const img = card.querySelector("img");

    card.querySelector(".next").onclick = () => {
      index = (index + 1) % images.length;
      img.src = images[index];
    };

    card.querySelector(".prev").onclick = () => {
      index = (index - 1 + images.length) % images.length;
      img.src = images[index];
    };

    container.appendChild(card);
  });
}

// =========================
// NOVEDADES (CARGA BAJO DEMANDA)
// =========================

const API_NOVEDADES =
  "https://script.google.com/macros/s/AKfycbwicOiA9TKaVjqd16nGUYnx9XghItMBT5OYCqbvuDpMaRr3x0tvsIuXbECoV6J-qbWX/exec";

let novedadesCargadas = false;

function cargarNovedades() {
  if (novedadesCargadas) return;

  const container = document.getElementById("novedades");
  const empty = document.getElementById("empty");

  if (!container || !empty) return;

  fetch(API_NOVEDADES)
    .then(res => res.json())
    .then(data => {
      renderNovedades(data);
      novedadesCargadas = true;
    })
    .catch(() => showEmpty());
}

function renderNovedades(novedades) {
  const container = document.getElementById("novedades");
  const empty = document.getElementById("empty");

  container.innerHTML = "";

  if (!novedades || novedades.length === 0) {
    empty.style.display = "block";
    return;
  }

  empty.style.display = "none";

  novedades.forEach(n => {
    const card = document.createElement("div");
    card.className = "news-card";

    card.innerHTML = `
      <h2>${n.titulo}</h2>
      <p>“${n.mensaje}”</p>
    `;

    container.appendChild(card);
  });
}

function showEmpty() {
  const empty = document.getElementById("empty");
  if (empty) empty.style.display = "block";
}