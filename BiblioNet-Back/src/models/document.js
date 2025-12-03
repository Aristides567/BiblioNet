import { getPool } from "../config/db.js";
import mssql from "mssql";

class Document {
  async create(documentData) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("titulo", mssql.VarChar(500), documentData.titulo)
        .input("descripcion", mssql.VarChar(2000), documentData.descripcion)
        .input("url_documento", mssql.VarChar(mssql.MAX), documentData.url_documento)
        .input("lenguaje", mssql.VarChar(10), documentData.lenguaje || "es")
        .input("publicacion", mssql.VarChar(255), documentData.publicacion)
        .input("ano_publicacion", mssql.Int, documentData.ano_publicacion)
        .input("isbn", mssql.VarChar(20), documentData.isbn)
        .input("status", mssql.VarChar(50), documentData.status || "Disponible")
        .input("tipo", mssql.VarChar(50), documentData.tipo)
        .input("subido_por", mssql.Int, documentData.subido_por)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_crear_documento");
      return result.output;
    } catch (err) {
      console.log("Error al crear el documento", err);
    }
  }

  async update(documentData) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("id", mssql.Int, documentData.id)
        .input("titulo", mssql.VarChar(500), documentData.titulo)
        .input("descripcion", mssql.VarChar(2000), documentData.descripcion)
        .input("url_documento", mssql.VarChar(mssql.MAX), documentData.url_documento)
        .input("lenguaje", mssql.VarChar(10), documentData.lenguaje || "es")
        .input("publicacion", mssql.VarChar(255), documentData.publicacion)
        .input("ano_publicacion", mssql.Int, documentData.ano_publicacion)
        .input("isbn", mssql.VarChar(20), documentData.isbn)
        .input("status", mssql.VarChar(50), documentData.status)
        .input("tipo", mssql.VarChar(50), documentData.tipo)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_actualizar_documento");
      return result.output;
    } catch (err) {
      console.log("Error al actualizar el documento", err);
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

      const result = await request.execute("sp_eliminar_documento");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar el documento", err);
    }
  }

  async getAll() {
    const pool = await getPool();
    try {
      const result = await pool.request().query("SELECT * FROM documentos");
      return result.recordset;
    } catch (err) {
      console.log("Error al obtener todos los documentos", err);
    }
  }

  async findById(id) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("id", mssql.Int, id)
        .query("SELECT * FROM documentos WHERE id = @id");
      return result.recordset;
    } catch (err) {
      console.log("Error al obtener el documento", err);
    }
  }

  async addAuthor(documentId, authorId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("autor_id", mssql.Int, authorId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_agregar_autor_documento");
      return result.output;
    } catch (err) {
      console.log("Error al asociar autor al documento", err);
    }
  }

  async removeAuthor(documentId, authorId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("autor_id", mssql.Int, authorId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_eliminar_autor_documento");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar autor del documento", err);
    }
  }

  async addCategory(documentId, categoryId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("categoria_id", mssql.Int, categoryId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_agregar_categoria_documento");
      return result.output;
    } catch (err) {
      console.log("Error al asociar categoria al documento", err);
    }
  }

  async removeCategory(documentId, categoryId) {
    const pool = await getPool();
    try {
      const request = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("categoria_id", mssql.Int, categoryId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_eliminar_categoria_documento");
      return result.output;
    } catch (err) {
      console.log("Error al eliminar categoria del documento", err);
    }
  }
}

export default Document;

