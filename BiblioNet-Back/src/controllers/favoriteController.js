import favoriteService from "../services/favoriteService.js";

class FavoriteController {
  async addFavorite(req, res, next) {
    try {
      const { usuario_id, documento_id } = req.body;
      const result = await favoriteService.addFavorite(Number(usuario_id), Number(documento_id));

      res.status(201).json({
        success: true,
        message: "Favorito agregado",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async removeFavorite(req, res, next) {
    try {
      const { usuarioId, documentoId } = req.params;
      const result = await favoriteService.removeFavorite(Number(usuarioId), Number(documentoId));

      res.status(200).json({
        success: true,
        message: "Favorito eliminado",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async getFavoritesByUser(req, res, next) {
    try {
      const { usuarioId } = req.params;
      const favorites = await favoriteService.getFavoritesByUser(Number(usuarioId));

      res.status(200).json({
        success: true,
        message: "Favoritos del usuario encontrados",
        data: favorites,
      });
    } catch (err) {
      next(err);
    }
  }

  async getFavoritesByDocument(req, res, next) {
    try {
      const { documentoId } = req.params;
      const favorites = await favoriteService.getFavoritesByDocument(Number(documentoId));

      res.status(200).json({
        success: true,
        message: "Favoritos del documento encontrados",
        data: favorites,
      });
    } catch (err) {
      next(err);
    }
  }
}

const favoriteController = new FavoriteController();

export default favoriteController;

