import MeGusta from "../models/meGusta.js";

class LikeService {
  async addLike(usuarioId, documentoId) {
    const like = new MeGusta();
    return await like.addLike(usuarioId, documentoId);
  }

  async removeLike(usuarioId, documentoId) {
    const like = new MeGusta();
    return await like.removeLike(usuarioId, documentoId);
  }

  async getLikesByUser(usuarioId) {
    const like = new MeGusta();
    return await like.getLikesByUser(usuarioId);
  }

  async getLikesByDocument(documentoId) {
    const like = new MeGusta();
    return await like.getLikesByDocument(documentoId);
  }
}

const likeService = new LikeService();

export default likeService;

