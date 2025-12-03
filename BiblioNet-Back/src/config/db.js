import mssql from "mssql";
import dotenv from 'dotenv'

dotenv.config()

const dbConfig = {
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
};

let pool;

const getPool = () => {
  if (!pool) {
    pool = new mssql.ConnectionPool(dbConfig)
      .connect()
      .then((pool) => {
        console.log("Conectado");
        return pool;
      })
      .catch((err) => {
        console.log("Error de base de datos", err);
      });
  }
  return pool;
};

const closePool = async () => {
    try{
        const pool = await pool;
        await pool.close();
        console.log("Conexion a SQL Server cerrada")
    } catch(err){
        console.log("Error al cerrar la conexion", err)
    }
}

export { getPool, closePool };
