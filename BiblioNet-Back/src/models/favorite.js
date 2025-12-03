import { getPool } from "../config/db.js";
import mssql from "mssql";

class Favorite {
  async addFavorite(usuarioId, documentoId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("usuario_id", mssql.Int, usuarioId)
        .input("documento_id", mssql.Int, documentoId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_agregar_favorito");
      return result.output;
    } catch (err) {
      console.log("Error al agregar favorito", err);
    }
  }

  async removeFavorite(usuarioId, documentoId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("usuario_id", mssql.Int, usuarioId)
        .input("documento_id", mssql.Int, documentoId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_eliminar_favorito");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar favorito", err);
    }
  }

  async getFavoritesByUser(usuarioId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("usuario_id", mssql.Int, usuarioId)
        .execute("sp_obtener_favoritos_por_usuario");

      return result.recordset;
    } catch (err) {
      console.log("Error al obtener favoritos por usuario", err);
    }
  }

  async getFavoritesByDocument(documentoId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("documento_id", mssql.Int, documentoId)
        .execute("sp_obtener_favoritos_por_documento");

      return result.recordset;
    } catch (err) {
      console.log("Error al obtener favoritos por documento", err);
    }
  }
}

export default Favorite;

