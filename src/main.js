const fetchUsersBtn = document.querySelector("#medics");
const userList = document.querySelector("#medicos-container");

// Base URL de la API (ajustar si el puerto cambia)
const baseUrl = "http://localhost:5500";

fetchUsersBtn.addEventListener("click", async () => {
  try {
    const medics = await fetchUsers();
    renderUserListItems(medics);
  } catch (error) {
    console.log("Error al obtener médicos:", error);
  }
});

async function fetchUsers() {
  // Pedimos la API en /medicos — dejamos la vista principal en '/'
  const response = await fetch(`${baseUrl}/medicos`);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const medics = await response.json();
  // medics es un arreglo de objetos { id, full_name, medical_room, speciality, ... }
  return medics;
}

function renderUserListItems(medics) {
  if (!Array.isArray(medics) || medics.length === 0) {
    userList.innerHTML = "<li>No hay médicos registrados</li>";
    return;
  }

  const markup = medics
    .map((medic) => {
      // Añadimos data-id y clases para facilitar la edición/eliminación
      // Determinar el campo id disponible en el objeto devuelto por la BD
      const medicId =
        medic.id ??
        medic.id_medico ??
        medic.ID ??
        medic.idMedico ??
        medic.id_medico_pk ??
        "";
      return `
        <li class="container__main d-flex p-3 align-items-center justify-content-between" data-id="${medicId}">
        <div>
          <p class="med-name"><b>Nombre</b>: ${medic.full_name}</p>
          <p class="med-room"><b>Sala</b>: ${medic.medical_room}</p>
          <p class="med-spec"><b>Especialidad</b>: ${medic.speciality}</p>
        </div>
        <div class="d-flex flex-column">
          <button class="btn btn-info btn-modify mb-2" data-id="${medicId}">Modificar</button>
          <button class="btn btn-danger btn-delete" data-id="${medicId}">Eliminar</button>
        </div>
      </li>`;
    })
    .join("");

  userList.innerHTML = markup;
}

// Event delegation para manejar Modificar y Eliminar
userList.addEventListener("click", async (event) => {
  const target = event.target;
  const li = target.closest("li");
  if (!li) return;
  const id = li.dataset.id;
  if (!id) {
    alert(
      "ID del médico no disponible. Recarga la lista e inténtalo de nuevo."
    );
    return;
  }

  // Eliminar
  if (target.classList.contains("btn-delete")) {
    const confirmar = confirm("¿Estás seguro de eliminar este médico?");
    if (!confirmar) return;

    try {
      const resp = await fetch(`${baseUrl}/medicos/${id}`, {
        method: "DELETE",
      });
      // Servidores suelen devolver 204 No Content o 200 OK
      if (resp.status === 204 || resp.ok) {
        // Remover del DOM
        li.remove();
      } else {
        const text = await resp.text();
        alert(`No se pudo eliminar: ${resp.status} ${text}`);
      }
    } catch (err) {
      console.error("Error al eliminar:", err);
      alert("Ocurrió un error al eliminar. Revisa la consola.");
    }
  }

  // Modificar (prompt sencillo)
  if (target.classList.contains("btn-modify")) {
    // Obtener valores actuales
    const currentName = li
      .querySelector(".med-name")
      .textContent.replace(/^\s*Nombre\s*:\s*/i, "")
      .trim();
    const currentRoom = li
      .querySelector(".med-room")
      .textContent.replace(/^\s*Sala\s*:\s*/i, "")
      .trim();
    const currentSpec = li
      .querySelector(".med-spec")
      .textContent.replace(/^\s*Especialidad\s*:\s*/i, "")
      .trim();

    const newName = prompt("Nombres y apellidos:", currentName);
    if (newName === null) return; // cancelado
    const newRoom = prompt("Sala:", currentRoom);
    if (newRoom === null) return;
    const newSpec = prompt("Especialidad:", currentSpec);
    if (newSpec === null) return;

    // Enviar PATCH con los nuevos datos
    try {
      const resp = await fetch(`${baseUrl}/medicos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newName,
          medical_room: newRoom,
          speciality: newSpec,
        }),
      });

      if (resp.ok) {
        // Actualizar vista localmente sin volver a pedir toda la lista
        li.querySelector(".med-name").innerHTML = `<b>Nombre</b>: ${newName}`;
        li.querySelector(".med-room").innerHTML = `<b>Sala</b>: ${newRoom}`;
        li.querySelector(
          ".med-spec"
        ).innerHTML = `<b>Especialidad</b>: ${newSpec}`;
      } else {
        const text = await resp.text();
        alert(`No se pudo actualizar: ${resp.status} ${text}`);
      }
    } catch (err) {
      console.error("Error al actualizar:", err);
      alert("Ocurrió un error al actualizar. Revisa la consola.");
    }
  }
});
