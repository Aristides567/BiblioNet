import { getPool } from "../config/db.js";
import mssql from "mssql";

class Author {
  async create(authorData) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("nombre", mssql.NVarChar, authorData.nombre)
        .input("biografia", mssql.NVarChar, authorData.biografia)
        .input("nacionalidad", mssql.NVarChar, authorData.nacionalidad)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_crear_autor");
      return result.output;
    } catch (err) {
      console.log("Error al crear el autor", err);
    }
  }

  async update(authorData) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("idautor", mssql.Int, authorData.idautor)
        .input("nombre", mssql.NVarChar, authorData.nombre)
        .input("biografia", mssql.NVarChar, authorData.biografia)
        .input("nacionalidad", mssql.NVarChar, authorData.nacionalidad)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));
      const result = await request.execute("sp_actualizar_autor");
      return result.output;
    } catch (err) {
      console.log("Error al actualizar el autor", err);
    }
  }

  async delete(id) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("id", mssql.Int, id)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));
      const result = await request.execute("sp_eliminar_autor");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar el autor", err);
    }
  }

  async getAll() {
    const pool = await getPool();
    try {
      const result = await pool.request().query("SELECT * FROM autores");
      return result.recordset;
    } catch (err) {
      console.log("Error al buscar a todos los autores", err);
    }
  }
}

export default Author;
