import mysql from "mysql2";

// 2. Configurar el Pool de Conexiones
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "admin1234",
  database: "medicosdb",
});

// 3. Obtener la interfaz de Promesas (async/await)
const db = pool.promise();

if (db) {
  console.log("Conexión exitosa");
}

// 4. Exportar el objeto para usarlo en otras partes de la app
// Nótese el uso de 'export default' en lugar de 'module.exports'.
export default db;
