import likeService from "../services/likeService.js";

class LikeController {
  async addLike(req, res, next) {
    try {
      const { usuario_id, documento_id } = req.body;
      const result = await likeService.addLike(Number(usuario_id), Number(documento_id));

      res.status(201).json({
        success: true,
        message: "Me gusta agregado",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async removeLike(req, res, next) {
    try {
      const { usuarioId, documentoId } = req.params;
      const result = await likeService.removeLike(Number(usuarioId), Number(documentoId));

      res.status(200).json({
        success: true,
        message: "Me gusta eliminado",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async getLikesByUser(req, res, next) {
    try {
      const { usuarioId } = req.params;
      const likes = await likeService.getLikesByUser(Number(usuarioId));

      res.status(200).json({
        success: true,
        message: "Me gusta del usuario encontrados",
        data: likes,
      });
    } catch (err) {
      next(err);
    }
  }

  async getLikesByDocument(req, res, next) {
    try {
      const { documentoId } = req.params;
      const likes = await likeService.getLikesByDocument(Number(documentoId));

      res.status(200).json({
        success: true,
        message: "Me gusta del documento encontrados",
        data: likes,
      });
    } catch (err) {
      next(err);
    }
  }
}

const likeController = new LikeController();

export default likeController;

