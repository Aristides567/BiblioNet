import userService from "../services/userService.js";
import jwt from "jsonwebtoken";

class UserController {
  async login(req, res, next) {
    try {
      const result = await userService.login(
        req.body.email,
        req.body.password
      );

      // login devuelve recordset; tomamos el primer usuario si existe
      const user = Array.isArray(result) && result.length > 0 ? result[0] : null;

      // Si no se encontró usuario o las credenciales son inválidas
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Credenciales inválidas",
        });
      }

      const payload = {
        idusuario: user.id ?? user.idusuario ?? user._id,
        email: user.email,
        tipo: user.tipo,
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "2h",
      });

      return res.status(200).json({
        success: true,
        message: "Inicio de sesion exitoso",
        token,
        user: {
          id: user.id ?? user.idusuario ?? user._id,
          nombre: user.nombre,
          email: user.email,
          tipo: user.tipo,
        },
      });
    } catch (err) {
      next(err);
    }
  }
  async register(req, res, next) {
    try {
      const user = await userService.register(req.body);
      res.status(201).json({
        success: true,
        message: "Usuario Creado",
        data: user,
      });
    } catch (err) {
      next(err);
    }
  }

  async FindByID(req, res, next) {
    try {
      const user = await userService.findUserById(req.params.id);
      res.status(200).json({
        success: true,
        message: "Usuario encontrado",
        data: user,
      });
    } catch (err) {
      next(err);
    }
  }

  async createUser(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({
        success: true,
        message: "Usuario Creado",
        data: user,
      });
    } catch (err) {
      next(err);
    }
  }
  async updateUser(req, res, next) {
    try {
      const user = await userService.updateUser(req.body);
      res.status(200).json({
        success: true,
        message: "Usuario actualizado",
        data: user,
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteUser(req, res, next) {
    try {
      const user = await userService.deleteUser(req.params.id);
      res.status(200).json({
        success: true,
        message: "Usuario eliminado",
        data: user,
      });
    } catch (err) {
      next(err);
    }
  }

  async getAll(req, res, next) {
    try {
      const users = await userService.findAllUsers();
      res.status(200).json({
        success: true,
        message: "Usuarios encontrados",
        data: users,
      });
    } catch (err) {
      next(err);
    }
  }
}

const userController = new UserController();

export default userController;
