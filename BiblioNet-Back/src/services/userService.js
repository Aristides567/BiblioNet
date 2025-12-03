import User from "../models/users.js";

class UserService {
  async register(userData) {
    const user = new User();
    return await user.register(userData);
  }
  async login(email, password) {
    const user = new User();
    return await user.login(email, password);
  }

  async findUserById(id) {
    const user = new User();
    return await user.findById(id);
  }

  //Admin
  async createUser(userData) {
    const user = new User();
    return await user.create(userData);
  }

  async updateUser(userData) {
    const user = new User();
    return await user.update(userData);
  }

  async deleteUser(id) {
    const user = new User();
    return await user.delete(id);
  }

  async findAllUsers() {
    const user = new User();
    return await user.getAll();
  }
}

const userService = new UserService();

export default userService;
