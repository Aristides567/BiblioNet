import Favorite from "../models/favorite.js";

class FavoriteService {
  async addFavorite(usuarioId, documentoId) {
    const favorite = new Favorite();
    return await favorite.addFavorite(usuarioId, documentoId);
  }

  async removeFavorite(usuarioId, documentoId) {
    const favorite = new Favorite();
    return await favorite.removeFavorite(usuarioId, documentoId);
  }

  async getFavoritesByUser(usuarioId) {
    const favorite = new Favorite();
    return await favorite.getFavoritesByUser(usuarioId);
  }

  async getFavoritesByDocument(documentoId) {
    const favorite = new Favorite();
    return await favorite.getFavoritesByDocument(documentoId);
  }
}

const favoriteService = new FavoriteService();

export default favoriteService;

