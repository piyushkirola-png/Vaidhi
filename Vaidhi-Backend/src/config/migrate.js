require("dotenv").config();
const fs = require("node:fs/promises");
const path = require("node:path");
const mysql = require("mysql2/promise");

const DB = process.env.MYSQL_DATABASE || "vaidhi";

const dbConfig = {
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: DB,
  multipleStatements: false,
};

async function getExistingTables(conn) {
  const [rows] = await conn.query(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = ?`,
    [DB],
  );
  return new Set(rows.map((r) => r.table_name));
}

async function getExistingColumns(conn, table) {
  const [rows] = await conn.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = ? AND table_name = ?`,
    [DB, table],
  );
  return new Set(rows.map((r) => r.column_name));
}

function parseSchema(sql) {
  const tables = []; // { name, createSql, columns: [{ name, definition }] }

  // strip comments
  const cleaned = sql.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--[^\n]*/g, "");

  // find each CREATE TABLE ... (...) ENGINE=...;
  const tableRegex =
    /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([a-zA-Z0-9_]+)`?\s*\(([\s\S]*?)\)\s*ENGINE\s*=[^;]*;/gi;
  let match;
  while ((match = tableRegex.exec(cleaned))) {
    const name = match[1];
    const body = match[2];
    const createSql = match[0];
    const columns = parseColumns(body);
    tables.push({ name, createSql, columns });
  }
  return tables;
}

function parseColumns(body) {
  // split body by top-level commas (ignore commas inside parens/quotes)
  const parts = [];
  let depth = 0;
  let current = "";
  let inQuote = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (inQuote) {
      current += ch;
      if (ch === inQuote && body[i - 1] !== "\\") inQuote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      inQuote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());

  const columns = [];
  for (const part of parts) {
    const p = part.trim();
    if (!p) continue;
    // skip keys / constraints
    if (
      /^(PRIMARY\s+KEY|UNIQUE\s+KEY|UNIQUE\s+INDEX|KEY|INDEX|CONSTRAINT|FOREIGN\s+KEY|FULLTEXT|CHECK)\b/i.test(
        p,
      )
    ) {
      continue;
    }
    const m = p.match(/^`?([a-zA-Z0-9_]+)`?\s+([\s\S]+)$/);
    if (!m) continue;
    const name = m[1];
    const definition = m[2].replace(/,$/, "").trim();
    columns.push({ name, definition });
  }
  return columns;
}

// ---------------- main ----------------

async function run() {
  const schemaPath = path.join(__dirname, "..", "..", "schema.sql");
  const raw = await fs.readFile(schemaPath, "utf8");

  // Ensure database exists
  const adminConn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
  });
  await adminConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await adminConn.end();

  const conn = await mysql.createConnection(dbConfig);
  console.log(`\n🚀 Syncing schema → "${DB}" (safe, no drops)\n`);

  const existingTables = await getExistingTables(conn);
  const tables = parseSchema(raw);

  let createdTables = 0;
  let addedColumns = 0;

  for (const table of tables) {
    if (!existingTables.has(table.name)) {
      // Create the whole table
      try {
        await conn.query(table.createSql);
        console.log(`✓ created table ${table.name}`);
        createdTables++;
      } catch (err) {
        console.error(`✗ failed to create ${table.name}:`, err.message);
      }
      continue;
    }

    // Table exists → check each column
    const existingCols = await getExistingColumns(conn, table.name);
    for (const col of table.columns) {
      if (existingCols.has(col.name)) continue;
      try {
        await conn.query(
          `ALTER TABLE \`${table.name}\` ADD COLUMN \`${col.name}\` ${col.definition}`,
        );
        console.log(`  ✓ added ${table.name}.${col.name}`);
        addedColumns++;
      } catch (err) {
        console.error(
          `  ✗ failed to add ${table.name}.${col.name}:`,
          err.message,
        );
      }
    }
  }

  // Tables that exist in DB but not in schema — we never drop, just info
  const schemaTableNames = new Set(tables.map((t) => t.name));
  for (const t of existingTables) {
    if (!schemaTableNames.has(t)) {
      console.log(
        `  ℹ table "${t}" exists in DB but not in schema.sql — kept (not dropped)`,
      );
    }
  }

  await conn.end();
  console.log(
    `\n✅ Done. Created tables: ${createdTables}, added columns: ${addedColumns}\n`,
  );
}

run().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
