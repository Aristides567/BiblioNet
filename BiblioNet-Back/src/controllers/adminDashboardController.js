import { getPool } from "../config/db.js";
import mssql from "mssql";

class AdminDashboardController {
  async getDocumentsSummary(req, res, next) {
    try {
      const pool = await getPool();
      const result = await pool.request().query("SELECT * FROM v_ResumenDocumentos");

      res.status(200).json({
        success: true,
        message: "Resumen de documentos obtenido",
        data: result.recordset,
      });
    } catch (err) {
      next(err);
    }
  }

  async getTopDocuments(req, res, next) {
    try {
      const limit = Number(req.query.limit) || 5;

      const pool = await getPool();
      const result = await pool
        .request()
        .input("limit", mssql.Int, limit)
        .query(`
          SELECT TOP (@limit)
              d.id,
              d.titulo,
              dbo.fn_PopularidadDocumento(d.id) AS popularidad,
              dbo.fn_TotalMeGustaDocumento(d.id) AS total_me_gusta
          FROM documentos d
          ORDER BY popularidad DESC;
        `);

      res.status(200).json({
        success: true,
        message: "Top de documentos obtenido",
        data: result.recordset,
      });
    } catch (err) {
      next(err);
    }
  }

  async getUsersActivity(req, res, next) {
    try {
      const pool = await getPool();
      const result = await pool.request().query(`
        SELECT 
            u.id,
            u.nombre,
            COUNT(DISTINCT d.id) AS total_documentos_subidos,
            COUNT(DISTINCT mg.documento_id) AS total_me_gusta_dados,
            COUNT(DISTINCT f.documento_id) AS total_favoritos_marcados
        FROM usuarios u
        LEFT JOIN documentos d ON u.id = d.subido_por
        LEFT JOIN Me_gusta mg ON u.id = mg.usuario_id
        LEFT JOIN Favoritos f ON u.id = f.usuario_id
        GROUP BY u.id, u.nombre;
      `);

      res.status(200).json({
        success: true,
        message: "Actividad de usuarios obtenida",
        data: result.recordset,
      });
    } catch (err) {
      next(err);
    }
  }

  async getDocumentDetail(req, res, next) {
    try {
      const id = Number(req.params.id);
      const pool = await getPool();

      const documentResult = await pool
        .request()
        .input("id", mssql.Int, id)
        .query(`
          SELECT 
            d.*,
            dbo.fn_TotalMeGustaDocumento(d.id) AS total_me_gusta,
            dbo.fn_PopularidadDocumento(d.id) AS popularidad
          FROM documentos d
          WHERE d.id = @id;
        `);

      if (documentResult.recordset.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Documento no encontrado",
        });
      }

      const categoriesResult = await pool
        .request()
        .input("id", mssql.Int, id)
        .query(`
          SELECT categoria_nombre
          FROM v_DocumentosConCategorias
          WHERE documento_id = @id;
        `);

      const document = documentResult.recordset[0];
      const categorias = categoriesResult.recordset.map((row) => row.categoria_nombre);

      res.status(200).json({
        success: true,
        message: "Detalle de documento obtenido",
        data: {
          ...document,
          categorias,
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

const adminDashboardController = new AdminDashboardController();

export default adminDashboardController;

