
import dotenv from "dotenv";
dotenv.config();

import pool from "./src/config/db.js";

async function testDatabaseConnection() {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database, current_user AS user"
    );

    console.log("Database connection successful!");
    console.log(result.rows[0]);
  } catch (error) {
    console.error("Database connection failed:", error.message);
  } finally {
    await pool.end();
  }
}

testDatabaseConnection();
