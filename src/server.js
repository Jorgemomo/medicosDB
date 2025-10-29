import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import db from "./connection.js"; // Archivo que contiene la conexión del pool (pool.promise())

const port = 5500;

const app = express();
app.use(cors());

// __dirname para ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Middlewares para parsear el body
app.use(express.urlencoded({ extended: true })); // para forms x-www-form-urlencoded
app.use(express.json()); // por si mandas JSON desde fetch

// Servir archivos estáticos (index.html y css)
app.use(express.static(path.join(__dirname, "..")));

// Ruta POST para recibir y guardar los datos
app.post("/medicos", async (req, res) => {
  console.log("POST /medicos body:", req.body);
  // 1. Extraer los datos del formulario de req.body
  const { full_name, medical_room, speciality } = req.body;

  // 2. Definir la consulta SQL
  const sql = `
        INSERT INTO medicos 
        (full_name, medical_room, speciality) 
        VALUES (?, ?, ?)
    `;

  // 3. Crear un array con los valores en el orden de los placeholders
  const valores = [full_name, medical_room, speciality];

  try {
    // 4. Ejecutar la consulta de forma segura
    const [resultado] = await db.execute(sql, valores);

    console.log(`Médico ${full_name} fue agregado con éxito`);
    console.log(resultado);

    // 5. Enviar una respuesta al cliente (ej: redirigir a una página de éxito)
    res.send("¡Empleado registrado exitosamente!");
    // O: res.redirect('/lista-empleados');
  } catch (error) {
    console.error("Error al insertar el empleado:", error);
    // Manejar errores como código duplicado, datos incorrectos, etc.
    res.status(500).send("Error del servidor al registrar el empleado.");
  }
});

// Endpoint para obtener la lista de médicos en formato JSON
// Mantener la ruta '/' para servir la vista estática (index.html).
// Exponer la API en '/medicos' para que el frontend la consuma sin conflicto.
app.get("/medicos", async (req, res) => {
  try {
    const [resultado] = await db.execute("SELECT * FROM medicos");
    console.log("GET /medicos ->", resultado);
    // Enviar la lista como JSON al cliente
    res.json(resultado);
  } catch (error) {
    console.error("Error al traer la info:", error);
    res.status(500).send("Error del servidor al traer la información.");
  }
});

app.patch("/medicos/:id", async (req, res) => {
  // 1. Extraer el ID del médico de los parámetros de la URL
  const { id } = req.params;
  console.log(`PATCH /medicos/${id} body:`, req.body);

  // 2. Extraer los datos a actualizar del cuerpo de la solicitud
  const { full_name, medical_room, speciality } = req.body;

  // 3. Construir dinámicamente la consulta SQL y el array de valores
  const camposParaActualizar = [];
  const valores = [];

  // Agregar campos solo si están presentes en el body
  if (full_name !== undefined) {
    camposParaActualizar.push("full_name = ?");
    valores.push(full_name);
  }
  if (medical_room !== undefined) {
    camposParaActualizar.push("medical_room = ?");
    valores.push(medical_room);
  }
  if (speciality !== undefined) {
    camposParaActualizar.push("speciality = ?");
    valores.push(speciality);
  }

  // Verificar si hay campos para actualizar
  if (camposParaActualizar.length === 0) {
    return res
      .status(400)
      .send("No se proporcionaron campos válidos para actualizar.");
  }

  // Unir los campos para formar la parte SET de la consulta
  const setClause = camposParaActualizar.join(", ");

  // Definir la consulta SQL completa
  const sql = `
        UPDATE medicos
        SET ${setClause}
        WHERE id_medico = ?
    `;

  // Agregar el ID al final del array de valores para el WHERE
  valores.push(id);

  try {
    // 4. Ejecutar la consulta de forma segura
    const [resultado] = await db.execute(sql, valores);

    // Verificar si se actualizó alguna fila
    if (resultado.affectedRows === 0) {
      console.log(`Médico con ID ${id} no encontrado para actualizar.`);
      // Si no se afectó ninguna fila, el médico no existía
      return res.status(404).send(`Médico con ID ${id} no encontrado.`);
    }

    console.log(`Médico con ID ${id} fue actualizado con éxito`);
    console.log(resultado);

    // 5. Enviar una respuesta de éxito (p.ej., el ID actualizado)
    res.send(`Médico con ID ${id} actualizado exitosamente.`);
  } catch (error) {
    console.error("Error al actualizar el médico:", error);
    // Manejar errores como código duplicado, datos incorrectos, etc.
    res.status(500).send("Error del servidor al actualizar el médico.");
  }
});

app.delete("/medicos/:id", async (req, res) => {
  // 1. Extraer el ID del médico de los parámetros de la URL
  const { id } = req.params;
  console.log(`DELETE /medicos/${id}`);

  // Definir la consulta SQL para la eliminación
  const sql = `
        DELETE FROM medicos
        WHERE id_medico = ?
    `;

  // 3. Crear un array con el valor del placeholder
  const valores = [id];

  try {
    // 4. Ejecutar la consulta de forma segura
    const [resultado] = await db.execute(sql, valores);

    // Verificar si se eliminó alguna fila
    if (resultado.affectedRows === 0) {
      console.log(`Médico con ID ${id} no encontrado.`);
      // Si no se afectó ninguna fila, el médico no existía
      return res.status(404).send(`Médico con ID ${id} no encontrado.`);
    }

    console.log(`Médico con ID ${id} fue eliminado con éxito`);
    console.log(resultado);

    // 5. Enviar una respuesta de éxito
    // HTTP 204 No Content es común para una eliminación exitosa
    res.status(204).send();
  } catch (error) {
    console.error("Error al eliminar el médico:", error);
    res.status(500).send("Error del servidor al eliminar el médico.");
  }
});

app.listen(port, () => {
  // Este callback se ejecuta cuando el servidor está listo
  console.log(`🚀 Servidor Express escuchando en http://localhost:${port}`);
  console.log("Presiona Ctrl+C para detenerlo");
});
