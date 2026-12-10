require("dotenv").config();
const fs = require("node:fs/promises");
const path = require("node:path");
const mysql = require("mysql2/promise");

async function initDatabase({ silent = false } = {}) {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
  });
  const schema = await fs.readFile(
    path.join(__dirname, "..", "..", "schema.sql"),
    "utf8",
  );
  await connection.query(schema);
  await connection.end();
  if (!silent) console.log("MySQL database and schema are ready.");
}

if (require.main === module) {
  initDatabase().catch((error) => {
    console.error("Database initialization failed:", error.message);
    process.exit(1);
  });
}

module.exports = { initDatabase };
