import { getPool } from "../config/db.js";
import mssql from "mssql";

class Category {
  async create(categoryData) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("nombre", mssql.NVarChar, categoryData.nombre)
        .input("descripcion", mssql.NVarChar, categoryData.descripcion)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_crear_categoria");
      return result.output;
    } catch (err) {
      console.log("Error al crear la categoria", err);
    }
  }

  async update(categoryData) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("idcategoria", mssql.Int, categoryData.idcategoria)
        .input("nombre", mssql.NVarChar, categoryData.nombre)
        .input("descripcion", mssql.NVarChar, categoryData.descripcion)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_actualizar_categoria");
      return result.output;
    } catch (err) {
      console.log("Error al actualizar la categoria", err);
    }
  }

  async delete(id) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("idcategoria", mssql.Int, id)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_eliminar_categoria");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar la categoria", err);
    }
  }

  async getAll() {
    const pool = await getPool();
    try {
      const result = await pool.request().query("SELECT * FROM categorias");
      return result.recordset;
    } catch (err) {
      console.log("Error al buscar a todos las categorias", err);
    }
  }
}

export default Category;
