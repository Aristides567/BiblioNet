import Author from "../models/author.js";

class AuthorService{
    async createAuthor(authorData){
        const author = new Author();
        return await author.create(authorData);
    }

    async updateAuthor(authorData){
        const author = new Author();
        return await author.update(authorData);
    }

    async deleteAuthor(id){
        const author = new Author();
        return await author.delete(id);
    }

    async getAllAuthors(){
        const author = new Author();
        return await author.getAll();
    }
}

const authorService = new AuthorService();

export default authorService;