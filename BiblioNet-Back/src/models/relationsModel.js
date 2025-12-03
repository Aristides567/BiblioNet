import { getPool } from "../config/db.js";
import mssql from "mssql";

class DocumentRelations {
  /* Autores */
  async getDocumentAuthors(documentId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .execute("sp_obtener_autores_documento");
      return result.recordset;
    } catch (err) {
      console.log("Error al obtener autores del documento", err);
      throw err;
    }
  }

  async getAvailableAuthors(documentId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .execute("sp_obtener_autores_no_asociados");
      return result.recordset;
    } catch (err) {
      console.log("Error al obtener autores disponibles", err);
      throw err;
    }
  }

  async addAuthorToDocument(documentId, authorId) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("autor_id", mssql.Int, authorId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_agregar_autor_documento");
      return result.output;
    } catch (err) {
      console.log("Error al agregar autor al documento", err);
      throw err;
    }
  }

  async removeAuthorFromDocument(documentId, authorId) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("autor_id", mssql.Int, authorId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_eliminar_autor_documento");
      return result.output;
    } catch (err) {
      console.log("Error al remover autor del documento", err);
      throw err;
    }
  }

  /* Categorias */
  async getDocumentCategories(documentId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .execute("sp_obtener_categorias_documento");
      return result.recordset;
    } catch (err) {
      console.log("Error al obtener categorías del documento", err);
      throw err;
    }
  }

  async getAvailableCategories(documentId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .execute("sp_obtener_categorias_no_asociadas");
      return result.recordset;
    } catch (err) {
      console.log("Error al obtener categorías disponibles", err);
      throw err;
    }
  }

  async addCategoryToDocument(documentId, categoryId) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("categoria_id", mssql.Int, categoryId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_agregar_categoria_documento");
      return result.output;
    } catch (err) {
      console.log("Error al agregar categoría al documento", err);
      throw err;
    }
  }

  async removeCategoryFromDocument(documentId, categoryId) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("categoria_id", mssql.Int, categoryId)
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(100));

      const result = await request.execute("sp_eliminar_categoria_documento");
      return result.output;
    } catch (err) {
      console.log("Error al remover categoría del documento", err);
      throw err;
    }
  }

  /* Vistas Completas */
  async getCompleteDocument(documentId) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .execute("sp_obtener_documento_completo");
      
      // Este SP devuelve múltiples resultados
      const documentInfo = result.recordsets[0]?.[0];
      const authors = result.recordsets[1] || [];
      const categories = result.recordsets[2] || [];
      
      return {
        document: documentInfo,
        authors: authors,
        categories: categories
      };
    } catch (err) {
      console.log("Error al obtener documento completo", err);
      throw err;
    }
  }

  /* ASIGNACIÓN MÚLTIPLE */
  async assignMultipleAuthors(documentId, authorIds) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("autor_ids", mssql.VarChar(mssql.MAX), authorIds.join(','))
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(500));

      const result = await request.execute("sp_asignar_multiple_autores_documento");
      return result.output;
    } catch (err) {
      console.log("Error al asignar múltiples autores", err);
      throw err;
    }
  }

  async assignMultipleCategories(documentId, categoryIds) {
    const pool = await getPool();
    try {
      const request = pool
        .request()
        .input("documento_id", mssql.Int, documentId)
        .input("categoria_ids", mssql.VarChar(mssql.MAX), categoryIds.join(','))
        .output("resultado", mssql.Bit)
        .output("mensaje", mssql.NVarChar(500));

      const result = await request.execute("sp_asignar_multiple_categorias_documento");
      return result.output;
    } catch (err) {
      console.log("Error al asignar múltiples categorías", err);
      throw err;
    }
  }

  /* ESTADÍSTICAS */
  async getRelationsStatistics() {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .execute("sp_obtener_estadisticas_relaciones");
      
      return {
        documentosSinAutores: result.recordsets[0]?.[0]?.documentos_sin_autores || 0,
        documentosSinCategorias: result.recordsets[1]?.[0]?.documentos_sin_categorias || 0,
        promedioAutoresPorDocumento: result.recordsets[2]?.[0]?.promedio_autores_por_documento || 0,
        promedioCategoriasPorDocumento: result.recordsets[3]?.[0]?.promedio_categorias_por_documento || 0
      };
    } catch (err) {
      console.log("Error al obtener estadísticas de relaciones", err);
      throw err;
    }
  }
}

export default DocumentRelations;