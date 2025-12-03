import { getPool } from "../config/db.js";
import mssql from "mssql";

class MeGusta {
  async addLike(usuarioId, documentoId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("usuario_id", mssql.Int, usuarioId)
        .input("documento_id", mssql.Int, documentoId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_agregar_me_gusta");
      return result.output;
    } catch (err) {
      console.log("Error al agregar me gusta", err);
    }
  }

  async removeLike(usuarioId, documentoId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("usuario_id", mssql.Int, usuarioId)
        .input("documento_id", mssql.Int, documentoId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_eliminar_me_gusta");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar me gusta", err);
    }
  }

  async getLikesByUser(usuarioId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("usuario_id", mssql.Int, usuarioId)
        .execute("sp_obtener_me_gusta_por_usuario");

      return result.recordset;
    } catch (err) {
      console.log("Error al obtener me gusta por usuario", err);
    }
  }

  async getLikesByDocument(documentoId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("documento_id", mssql.Int, documentoId)
        .execute("sp_obtener_me_gusta_por_documento");

      return result.recordset;
    } catch (err) {
      console.log("Error al obtener me gusta por documento", err);
    }
  }
}

export default MeGusta;

