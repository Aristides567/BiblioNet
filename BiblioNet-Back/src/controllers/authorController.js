import authorService from "../services/author.js";

class AuthorController {
  async createAuthor(req, res, next) {
    try {
      const author = await authorService.createAuthor(req.body);
      return res.status(201).json({
        succes: true,
        message: "Autor Creado",
        data: author,
      });
    } catch (err) {
      next(err);
    }
  }

  async updateAuthor(req, res, next) {
    try {
      const author = await authorService.updateAuthor(req.body);
      return res.status(201).json({
        succes: true,
        message: "Autor actualizado",
        data: author,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteAuthor(req, res, next) {
    try {
      const author = await authorService.deleteAuthor(req.params.id);
      return res.status(201).json({
        succes: true,
        message: "Autor eliminado",
        data: author,
      });
    } catch (err) {
      next(err);
    }
  }

  async getAllAuthors(req, res, next) {
    try {
      const authors = await authorService.getAllAuthors();
      return res.status(201).json({
        succes: true,
        message: "Autores encontrados",
        data: authors,
      });
    } catch (err) {
      next(err);
    }
  }
}

const authorController = new AuthorController();

export default authorController;
