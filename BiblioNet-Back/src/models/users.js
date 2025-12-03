import { getPool } from "../config/db.js";
import mssql from "mssql";

class User {
  async register(userData) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("nombre", mssql.NVarChar, userData.nombre)
        .input("email", mssql.NVarChar, userData.email)
        .input("password", mssql.NVarChar, userData.password)
        .input("telefono", mssql.NVarChar, userData.telefono)
        .input("direccion", mssql.NVarChar, userData.direccion)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_crear_usuario");
      return result.output;
    } catch (err) {
      console.log("Error al crear el usuario", err);
    }
  }

  async login(email, password) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("email", mssql.NVarChar(100), email)
        .input("password", mssql.NVarChar(100), password)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));
      const result = await request.execute("sp_inicio_sesion");
      return result.recordset;
    } catch (error) {
      console.log("Error al iniciar sesion", error);
    }
  }

  async findById(id) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("id", mssql.Int, id)
        .query("SELECT * FROM usuarios WHERE id = @id");
      return result.recordset;
    } catch (err) {
      console.log("Error al buscar el usuario", err);
    }
  }

  //Admin

  async create(userData){
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("nombre", mssql.NVarChar, userData.nombre)
        .input("email", mssql.NVarChar, userData.email)
        .input("password", mssql.NVarChar, userData.password)
        .input("telefono", mssql.NVarChar, userData.telefono)
        .input("direccion", mssql.NVarChar, userData.direccion)
        .input("tipo", mssql.NVarChar, userData.tipo)
        .input("estado", mssql.Bit, userData.estado)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_crear_usuario_admin");
      return result.output;
    } catch (err) {
      console.log("Error al crear el usuario", err);
    }
  }

  async update(userData) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("idusuario", mssql.Int, userData.idusuario)
        .input("nombre", mssql.VarChar(100), userData.nombre)
        .input("telefono", mssql.VarChar(15), userData.telefono)
        .input("direccion", mssql.VarChar(mssql.MAX), userData.direccion)
        .input("tipo", mssql.NVarChar, userData.tipo)
        .input("estado", mssql.Bit, userData.estado)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_update_user");

      return result.output;
    } catch (err) {
      console.log("Error al actualizar el usuario", err);
      throw err;
    }
  }

  async delete(id) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("id", mssql.Int, id)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));
      const result = await request.execute("sp_eliminar_usuario");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar el usuario", err);
    }
  }

  async getAll() {
    const pool = await getPool();
    try {
      const result = await pool.request().query("SELECT * FROM usuarios");
      return result.recordset;
    } catch (err) {
      console.log("Error al buscar a todos los usuarios", err);
    }
  }
}

export default User;
