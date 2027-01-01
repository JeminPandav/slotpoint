const { Sequelize } = require("sequelize");
const { Pool } = require("pg");
const crypto = require("crypto");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

function getDecryptedPassword() {
  try {
    const enc = process.env.DB_PASSWORD_ENC;
    const secret = process.env.DB_SECRET_KEY;
    if (enc && secret && enc.includes(":")) {
      const [ivHex, encryptedHex] = enc.split(":");
      const key = Buffer.from(secret.trim(), "hex");
      const iv = Buffer.from(ivHex.trim(), "hex");
      const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
      let decrypted = decipher.update(encryptedHex.trim(), "hex", "utf8");
      decrypted += decipher.final("utf8");
      return String(decrypted);
    }
  } catch (e) {
    console.error("Decryption error:", e.message);
  }
  return String(process.env.DB_PASSWORD || "admin@123");
}

const dbPassword = getDecryptedPassword();

const sequelize = new Sequelize(
  process.env.DB_NAME || "slotpoint_db",
  process.env.DB_USER || "postgres",
  dbPassword,
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    dialect: "postgres",
    logging: false,
  }
);

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "slotpoint_db",
  password: dbPassword,
  port: Number(process.env.DB_PORT || 5432),
});

module.exports = { sequelize, pool };
