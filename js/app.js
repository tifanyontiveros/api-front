const API_URL = "https://alumnos.webhop.me/alumnos";

const secciones = {
    listar:          { titulo: "Lista de Alumnos",    icono: "bi-list-ul",       color: "var(--primary)" },
    agregar:         { titulo: "Registrar Alumno",    icono: "bi-person-plus",   color: "var(--success)" },
    buscarId:        { titulo: "Buscar por ID",       icono: "bi-search",        color: "var(--primary)" },
    buscarMatricula: { titulo: "Buscar por Matrícula",icono: "bi-card-text",     color: "var(--info)" },
    actualizar:      { titulo: "Actualizar Alumno",   icono: "bi-pencil-square", color: "var(--warning)" },
};

function mostrarSeccion(nombre, link) {
    document.querySelectorAll(".seccion").forEach(s => s.style.display = "none");
    document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active-nav"));
    const key = nombre.charAt(0).toUpperCase() + nombre.slice(1);
    document.getElementById("seccion" + key).style.display = "block";
    const cfg = secciones[nombre];
    document.getElementById("tituloPagina").textContent = cfg.titulo;
    document.getElementById("pageIcon").innerHTML =
        `<i class="${cfg.icono}" style="color:${cfg.color};font-size:1rem;"></i>`;
    if (link) link.classList.add("active-nav");
    if (nombre === "listar") listarAlumnos();
}

function mostrarAlerta(mensaje, tipo = "success") {
    const container = document.getElementById("alertaContainer");
    const div = document.createElement("div");
    div.className = `alerta ${tipo}`;
    const iconos = { success: "bi-check-circle-fill", danger: "bi-x-circle-fill", warning: "bi-exclamation-triangle-fill" };
    div.innerHTML = `
        <i class="bi ${iconos[tipo] || 'bi-info-circle'}" style="font-size:1rem;flex-shrink:0;"></i>
        <span>${mensaje}</span>
        <button class="close-btn" onclick="this.parentElement.remove()">&times;</button>`;
    container.appendChild(div);
    setTimeout(() => div.remove(), 4500);
}

function formatearFecha(fechaISO) {
    if (!fechaISO) return "—";
    return new Date(fechaISO).toLocaleDateString("es-MX");
}

function iniciales(nombre) {
    return nombre.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
}

function crearCard(alumno) {
    return `
        <div class="resultado-card">
            <div class="rc-header">
                <div class="rc-avatar">${iniciales(alumno.nombre)}</div>
                <div>
                    <p class="rc-nombre">${alumno.nombre}</p>
                    <p class="rc-matricula">Matrícula: ${alumno.matricula}</p>
                </div>
            </div>
            <div class="rc-body">
                <div class="rc-field"><label>ID</label><span>${alumno.id}</span></div>
                <div class="rc-field"><label>Sexo</label><span>${alumno.sexo === 'M' ? 'Masculino' : 'Femenino'}</span></div>
                <div class="rc-field"><label>Domicilio</label><span>${alumno.domicilio}</span></div>
                <div class="rc-field">
                    <label>Fecha Nac.</label>
                    <span>${formatearFecha(alumno.fechaNac || alumno.fechanac)}</span>
                </div>
                <div class="rc-field">
                    <label>Status</label>
                    <span class="badge-status ${alumno.status === 1 ? 'badge-activo' : 'badge-inactivo'}">
                        ${alumno.status === 1 ? 'Activo' : 'Inactivo'}
                    </span>
                </div>
            </div>
        </div>`;
}

async function listarAlumnos() {
    const tbody = document.getElementById("tablaAlumnos");
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:2rem;">
        <i class="bi bi-hourglass-split"></i> Cargando...</td></tr>`;
    try {
        const res  = await fetch(`${API_URL}/todos`);
        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:2rem;">
                <i class="bi bi-inbox"></i> No hay alumnos registrados.</td></tr>`;
            return;
        }
        tbody.innerHTML = data.map(a => `
            <tr>
                <td><strong>${a.id}</strong></td>
                <td style="font-family:monospace;font-size:0.82rem;">${a.matricula}</td>
                <td>${a.nombre}</td>
                <td style="color:var(--text-muted);">${a.domicilio}</td>
                <td style="color:var(--text-muted);">${formatearFecha(a.fechaNac || a.fechanac)}</td>
                <td>${a.sexo === 'M' ? 'Masculino' : 'Femenino'}</td>
                <td>
                    <span class="badge-status ${a.status === 1 ? 'badge-activo' : 'badge-inactivo'}">
                        ${a.status === 1 ? 'Activo' : 'Inactivo'}
                    </span>
                </td>
                <td>
                    <button class="btn-action toggle" onclick="toggleStatus(${a.id})" title="Cambiar status">
                        <i class="bi bi-toggle-on"></i>
                    </button>
                    <button class="btn-action delete" onclick="borrarAlumno(${a.id})" title="Eliminar">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`).join("");
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--danger);padding:2rem;">
            <i class="bi bi-wifi-off"></i> Error de conexión con el servidor.</td></tr>`;
        console.error(err);
    }
}

document.getElementById("formAgregar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fields = ["matricula", "nombre", "domicilio", "fechanac", "sexo"];
    let valid = true;
    fields.forEach((id) => {
        const el = document.getElementById(id);
        if (!el.value.trim()) { el.classList.add("is-invalid"); valid = false; }
        else el.classList.remove("is-invalid");
    });
    if (!valid) return;
    const nuevoAlumno = {
        matricula: document.getElementById("matricula").value.trim(),
        nombre:    document.getElementById("nombre").value.trim(),
        domicilio: document.getElementById("domicilio").value.trim(),
        fechanac:  document.getElementById("fechanac").value,
        sexo:      document.getElementById("sexo").value,
        status:    0,
    };
    try {
        const res  = await fetch(`${API_URL}`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify(nuevoAlumno),
        });
        const data = await res.json();
        if (res.ok) {
            mostrarAlerta(`Alumno registrado con ID: ${data.id}`, "success");
            document.getElementById("formAgregar").reset();
            fields.forEach(id => document.getElementById(id).classList.remove("is-invalid"));
        } else {
            mostrarAlerta(data.error || "Error al agregar alumno.", "danger");
        }
    } catch (err) {
        mostrarAlerta("Error de conexión al agregar alumno.", "danger");
        console.error(err);
    }
});

async function buscarPorId() {
    const id        = document.getElementById("buscarIdInput").value.trim();
    const resultado = document.getElementById("resultadoBuscarId");
    if (!id) { resultado.innerHTML = `<div class="alerta warning mt-3"><i class="bi bi-exclamation-triangle-fill"></i> Ingresa un ID.</div>`; return; }
    try {
        const res = await fetch(`${API_URL}/${id}`);
        if (res.status === 404) {
            resultado.innerHTML = `<div class="alerta warning mt-3"><i class="bi bi-search"></i> Alumno no encontrado.</div>`;
            return;
        }
        const alumno = await res.json();
        resultado.innerHTML = crearCard(alumno);
    } catch (err) {
        resultado.innerHTML = `<div class="alerta danger mt-3"><i class="bi bi-x-circle-fill"></i> Error al buscar alumno.</div>`;
        console.error(err);
    }
}

async function buscarPorMatricula() {
    const matricula = document.getElementById("buscarMatriculaInput").value.trim();
    const resultado = document.getElementById("resultadoBuscarMatricula");
    if (!matricula) { resultado.innerHTML = `<div class="alerta warning mt-3"><i class="bi bi-exclamation-triangle-fill"></i> Ingresa una matrícula.</div>`; return; }
    try {
        const res = await fetch(`${API_URL}/matricula/${matricula}`);
        if (res.status === 404) {
            resultado.innerHTML = `<div class="alerta warning mt-3"><i class="bi bi-search"></i> Alumno no encontrado.</div>`;
            return;
        }
        const alumno = await res.json();
        resultado.innerHTML = crearCard(alumno);
    } catch (err) {
        resultado.innerHTML = `<div class="alerta danger mt-3"><i class="bi bi-x-circle-fill"></i> Error al buscar por matrícula.</div>`;
        console.error(err);
    }
}

async function borrarAlumno(id) {
    if (!confirm(`¿Eliminar alumno con ID ${id}?`)) return;
    try {
        const res  = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (res.ok) { mostrarAlerta(data.mensaje, "success"); listarAlumnos(); }
        else mostrarAlerta(data.error || "Error al eliminar.", "danger");
    } catch (err) {
        mostrarAlerta("Error de conexión al eliminar.", "danger");
        console.error(err);
    }
}

document.getElementById("formActualizar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("actualizarId").value.trim();
    if (!id) { mostrarAlerta("Ingresa el ID del alumno a actualizar.", "warning"); return; }
    const datos = {};
    const nombre    = document.getElementById("actualizarNombre").value.trim();
    const domicilio = document.getElementById("actualizarDomicilio").value.trim();
    const fechanac  = document.getElementById("actualizarFecha").value;
    const sexo      = document.getElementById("actualizarSexo").value;
    if (nombre)    datos.nombre    = nombre;
    if (domicilio) datos.domicilio = domicilio;
    if (fechanac)  datos.fechanac  = fechanac;
    if (sexo)      datos.sexo      = sexo;
    if (Object.keys(datos).length === 0) {
        mostrarAlerta("Completa al menos un campo para actualizar.", "warning");
        return;
    }
    try {
        const res  = await fetch(`${API_URL}/${id}`, {
            method:  "PUT",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify(datos),
        });
        const data = await res.json();
        if (res.ok) {
            mostrarAlerta(data.mensaje, "success");
            document.getElementById("resultadoActualizar").innerHTML =
                `<div class="alerta success"><i class="bi bi-check-circle-fill"></i> ${data.mensaje}</div>`;
            document.getElementById("formActualizar").reset();
        } else {
            document.getElementById("resultadoActualizar").innerHTML =
                `<div class="alerta danger"><i class="bi bi-x-circle-fill"></i> ${data.error || "Error al actualizar."}</div>`;
        }
    } catch (err) {
        mostrarAlerta("Error de conexión al actualizar.", "danger");
        console.error(err);
    }
});

async function toggleStatus(id) {
    try {
        const res  = await fetch(`${API_URL}/${id}/status`, { method: "PATCH" });
        const data = await res.json();
        if (res.ok) { mostrarAlerta(data.mensaje, "success"); listarAlumnos(); }
        else mostrarAlerta(data.error || "Error al cambiar status.", "danger");
    } catch (err) {
        mostrarAlerta("Error de conexión al cambiar status.", "danger");
        console.error(err);
    }
}

listarAlumnos();