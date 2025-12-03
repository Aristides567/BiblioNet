CREATE DATABASE BiblioNet_DB;
GO
USE BiblioNet_DB;
GO

CREATE TABLE usuarios (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    telefono VARCHAR(15),
    direccion VARCHAR(MAX),
    tipo VARCHAR(20) DEFAULT 'usuario',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado BIT NOT NULL DEFAULT 1, 

    CONSTRAINT chk_tipo CHECK (tipo IN ('admin', 'usuario'))
);
GO

CREATE TABLE categorias (
    id INT PRIMARY KEY IDENTITY (1,1),
    nombre VARCHAR(255) NOT NULL,
    descripcion VARCHAR(100) NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) NOT NULL DEFAULT 'activo',
    CONSTRAINT chk_estado_categoria CHECK (estado IN ('activo', 'inactivo'))
);
GO

CREATE TABLE autores (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre VARCHAR(255) NOT NULL,
    biografia VARCHAR(MAX),
    nacionalidad VARCHAR(100),
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);
GO

CREATE TABLE documentos (
    id INT PRIMARY KEY IDENTITY(1,1),
    titulo VARCHAR(500) NOT NULL,
    descripcion VARCHAR(2000),
    url_documento VARCHAR(MAX),
    lenguaje VARCHAR(10) DEFAULT 'es',
    publicacion VARCHAR(255),
    ano_publicacion INT,
    isbn VARCHAR(20),
    status VARCHAR(50) NOT NULL DEFAULT 'Disponible',
    tipo VARCHAR(50) NOT NULL,
    subido_por INT,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizada DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_tipo_documento CHECK(tipo IN ('Libro', 'Articulo')),
    CONSTRAINT chk_status CHECK(status IN ('Disponible', 'No disponible')),
    CONSTRAINT chk_lenguaje CHECK(lenguaje IN ('es', 'en')),
    CONSTRAINT fk_subido_por FOREIGN KEY (subido_por) REFERENCES usuarios(id)
);
GO

CREATE TABLE documentos_autores (
    documento_id INT NOT NULL,
    autor_id INT NOT NULL,
    PRIMARY KEY (documento_id, autor_id),
    CONSTRAINT fk_documento_autor FOREIGN KEY (documento_id) REFERENCES documentos(id),
    CONSTRAINT fk_autor_documento FOREIGN KEY (autor_id) REFERENCES autores(id)
);
GO

CREATE TABLE documentos_categorias (
    documento_id INT NOT NULL,
    categoria_id INT NOT NULL,
    PRIMARY KEY (documento_id, categoria_id),
    CONSTRAINT fk_documento_categoria FOREIGN KEY (documento_id) REFERENCES documentos(id),
    CONSTRAINT fk_categoria_documento FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);
GO

CREATE TABLE me_gusta (
    usuario_id INT NOT NULL,
    documento_id INT NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, documento_id),
    CONSTRAINT fk_megusta_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    CONSTRAINT fk_megusta_documento FOREIGN KEY (documento_id) REFERENCES documentos(id)
);
GO

CREATE TABLE favoritos (
    usuario_id INT NOT NULL,
    documento_id INT NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, documento_id),
    CONSTRAINT fk_favoritos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    CONSTRAINT fk_favoritos_documento FOREIGN KEY (documento_id) REFERENCES documentos(id)
);
GO

-- Indices
CREATE INDEX IX_documentos_subido_por ON documentos(subido_por);
CREATE INDEX IX_me_gusta_usuario ON me_gusta(usuario_id);
CREATE INDEX IX_me_gusta_documento ON me_gusta(documento_id);
CREATE INDEX IX_favoritos_usuario ON favoritos(usuario_id);
CREATE INDEX IX_favoritos_documento ON favoritos(documento_id);
CREATE INDEX IX_doc_cat_categoria ON documentos_categorias(categoria_id);
GO

-- Usuario

CREATE PROCEDURE sp_crear_usuario 
    @nombre VARCHAR(100),
    @email VARCHAR(100),
    @password VARCHAR(255),
    @telefono VARCHAR(15),
    @direccion VARCHAR(MAX),
    @resultado BIT OUTPUT,
    @mensaje NVARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM usuarios WHERE email = @email)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = N'Ya existe un usuario con este correo';
        RETURN;
    END

    INSERT INTO usuarios (nombre, email, password, telefono, direccion)
    VALUES (@nombre, @email, @password, @telefono, @direccion);

    SET @resultado = 1;
    SET @mensaje = N'El usuario se ha creado correctamente';
END
GO

CREATE PROCEDURE sp_crear_usuario_admin
    @nombre VARCHAR(100),
    @email VARCHAR(100),
    @password VARCHAR(255),
    @telefono VARCHAR(15),
    @direccion VARCHAR(MAX),
    @tipo VARCHAR(20),
    @estado BIT,
    @resultado BIT OUTPUT,
    @mensaje NVARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM usuarios WHERE email = @email)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = N'Ya existe un usuario con este correo';
        RETURN;
    END

    INSERT INTO usuarios (nombre, email, password, telefono, direccion, tipo, estado)
    VALUES (@nombre, @email, @password, @telefono, @direccion, @tipo, @estado);

    SET @resultado = 1;
    SET @mensaje = N'El usuario administrador se ha creado correctamente';
END
GO

CREATE PROCEDURE sp_update_user 
    @idusuario INT,
    @nombre VARCHAR(100),
    @telefono VARCHAR(15),
    @direccion VARCHAR(MAX),
    @tipo VARCHAR(20),
    @estado BIT,
    @resultado BIT OUTPUT,
    @mensaje NVARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(SELECT 1 FROM usuarios WHERE id = @idusuario)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = N'Usuario no encontrado';
        RETURN;
    END

    UPDATE usuarios
    SET nombre   = @nombre,
        telefono = @telefono,
        direccion = @direccion,
        tipo = @tipo,
        estado = @estado
    WHERE id = @idusuario;

    SET @resultado = 1;
    SET @mensaje = N'Usuario actualizado correctamente';
END
GO

CREATE PROCEDURE sp_eliminar_usuario
    @id INT,
    @resultado BIT OUTPUT,
    @mensaje NVARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF NOT EXISTS(SELECT 1 FROM usuarios WHERE id = @id)
        BEGIN
            SET @resultado = 0;
            SET @mensaje = N'Usuario no encontrado';
            RETURN;
        END

        UPDATE usuarios
        SET estado = 0
        WHERE id = @id;

        SET @resultado = 1;
        SET @mensaje = N'El usuario se ha inactivado correctamente';
    END TRY
    BEGIN CATCH
        SET @resultado = 0;
        SET @mensaje = ERROR_MESSAGE();
    END CATCH
END
GO

CREATE PROCEDURE sp_inicio_sesion 
    @email VARCHAR(100),
    @password VARCHAR(255),
    @resultado BIT OUTPUT,
    @mensaje NVARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS(SELECT 1 FROM usuarios WHERE email = @email AND password = @password AND estado = 1)
        BEGIN
            SET @resultado = 1;
            SET @mensaje = N'Inicio de sesión exitoso';
            
            SELECT *
            FROM usuarios 
            WHERE email = @email AND password = @password AND estado = 1;
        END
        ELSE
        BEGIN
            SET @resultado = 0;
            IF NOT EXISTS(SELECT 1 FROM usuarios WHERE email = @email)
                SET @mensaje = N'Usuario no encontrado';
            ELSE
                SET @mensaje = N'Contraseña incorrecta o usuario inactivo';
        END
    END TRY
    BEGIN CATCH
        SET @resultado = 0;
        SET @mensaje = N'Error en el sistema: ' + ERROR_MESSAGE();
    END CATCH
END
GO

-- Categoria

CREATE PROCEDURE sp_crear_categoria
    @nombre VARCHAR(255),
    @descripcion VARCHAR(100),
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS(SELECT 1 FROM categorias WHERE nombre = @nombre)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Ya existe una categoria con el mismo nombre';
        RETURN;
    END

    INSERT INTO categorias (nombre, descripcion)
    VALUES (@nombre, @descripcion);

    SET @resultado = 1;
    SET @mensaje = 'Se ha agregado la categoria correctamente';
END
GO

CREATE PROCEDURE sp_actualizar_categoria
    @idcategoria INT,
    @nombre VARCHAR(255),
    @descripcion VARCHAR(100),
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(SELECT 1 FROM categorias WHERE id = @idcategoria)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Categoria no encontrada';
        RETURN;
    END

    UPDATE categorias
    SET nombre = @nombre,
        descripcion = @descripcion
    WHERE id = @idcategoria;

    SET @resultado = 1;
    SET @mensaje = 'Categoria actualizada correctamente';
END
GO

CREATE PROCEDURE sp_eliminar_categoria
    @idcategoria INT,
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(SELECT 1 FROM categorias WHERE id = @idcategoria)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Categoria no encontrada';
        RETURN;
    END

    UPDATE categorias
    SET estado = 'inactivo'
    WHERE id = @idcategoria;

    SET @resultado = 1;
    SET @mensaje = 'Categoria eliminada correctamente';
END
GO

-- Autores
CREATE PROCEDURE sp_crear_autor
    @nombre VARCHAR(255),
    @biografia VARCHAR(100),
	@nacionalidad VARCHAR(100),
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS(SELECT 1 FROM autores WHERE nombre = @nombre)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Ya existe un autor con el mismo nombre';
        RETURN;
    END

    INSERT INTO autores(nombre, biografia, nacionalidad)
    VALUES (@nombre, @biografia, @nacionalidad);

    SET @resultado = 1;
    SET @mensaje = 'Se ha agregado el autor correctamente';
END
GO


CREATE PROCEDURE sp_actualizar_autor
    @idautor INT,
    @nombre VARCHAR(255),
    @biografia VARCHAR(100),
	@nacionalidad VARCHAR(100),
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(SELECT 1 FROM autores WHERE id = @idautor)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Autor no encontrada';
        RETURN;
    END

    UPDATE autores
    SET nombre = @nombre,
        biografia = @biografia,
		nacionalidad = @nacionalidad
    WHERE id = @idautor;

    SET @resultado = 1;
    SET @mensaje = 'Autor actualizado correctamente';
END
GO

CREATE PROCEDURE sp_eliminar_autor
    @idautor INT,
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(SELECT 1 FROM autores WHERE id = @idautor)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Autor no encontrada';
        RETURN;
    END

    UPDATE autores
    SET estado = 'inactivo'
    WHERE id = @idautor;

    SET @resultado = 1;
    SET @mensaje = 'Autor eliminado correctamente';
END
GO

-- Documentos

CREATE PROCEDURE sp_crear_documento
  @titulo           VARCHAR(500),
  @descripcion      VARCHAR(2000) = NULL,
  @url_documento    VARCHAR(MAX) = NULL,
  @lenguaje         VARCHAR(10) = 'es',
  @publicacion      VARCHAR(255) = NULL,
  @ano_publicacion  INT = NULL,
  @isbn             VARCHAR(20) = NULL,
  @status           VARCHAR(50) = 'Disponible',
  @tipo             VARCHAR(50),
  @subido_por       INT,
  @resultado        BIT OUTPUT,
  @mensaje          NVARCHAR(100) OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  BEGIN TRY
    INSERT INTO documentos(
      titulo, descripcion, url_documento, lenguaje, publicacion,
      ano_publicacion, isbn, status, tipo, subido_por
    )
    VALUES(
      @titulo, @descripcion, @url_documento, @lenguaje, @publicacion,
      @ano_publicacion, @isbn, @status, @tipo, @subido_por
    );

    SET @resultado = 1;
    SET @mensaje   = N'Documento creado correctamente';
  END TRY
  BEGIN CATCH
    SET @resultado = 0;
    SET @mensaje   = ERROR_MESSAGE();
  END CATCH;
END;
GO

CREATE PROCEDURE sp_actualizar_documento
  @id              INT,
  @titulo          VARCHAR(500),
  @descripcion     VARCHAR(2000) = NULL,
  @url_documento   VARCHAR(MAX) = NULL,
  @lenguaje        VARCHAR(10) = 'es',
  @publicacion     VARCHAR(255) = NULL,
  @ano_publicacion INT = NULL,
  @isbn            VARCHAR(20) = NULL,
  @status          VARCHAR(50),
  @tipo            VARCHAR(50),
  @resultado       BIT OUTPUT,
  @mensaje         NVARCHAR(100) OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  BEGIN TRY
    IF NOT EXISTS (SELECT 1 FROM documentos WHERE id = @id)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = N'Documento no encontrado';
        RETURN;
    END

    UPDATE documentos
    SET
      titulo          = @titulo,
      descripcion     = @descripcion,
      url_documento   = @url_documento,
      lenguaje        = @lenguaje,
      publicacion     = @publicacion,
      ano_publicacion = @ano_publicacion,
      isbn            = @isbn,
      status          = @status,
      tipo            = @tipo,
      fecha_actualizada = GETDATE()
    WHERE id = @id;

    SET @resultado = 1;
    SET @mensaje   = N'Documento actualizado correctamente';
  END TRY
  BEGIN CATCH
    SET @resultado = 0;
    SET @mensaje   = ERROR_MESSAGE();
  END CATCH;
END;
GO

CREATE PROCEDURE sp_eliminar_documento
  @id        INT,
  @resultado BIT OUTPUT,
  @mensaje   NVARCHAR(100) OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  BEGIN TRY
    IF NOT EXISTS (SELECT 1 FROM documentos WHERE id = @id)
    BEGIN
        SET @resultado = 0;
        SET @mensaje = N'Documento no encontrado';
        RETURN;
    END

    DELETE FROM documentos
    WHERE id = @id;

    SET @resultado = 1;
    SET @mensaje   = N'Documento eliminado correctamente';
  END TRY
  BEGIN CATCH
    SET @resultado = 0;
    SET @mensaje   = ERROR_MESSAGE();
  END CATCH;
END;
GO

-- Documeto Autor

CREATE PROCEDURE sp_agregar_autor_documento
  @documento_id INT,
  @autor_id     INT,
  @resultado    BIT OUTPUT,
  @mensaje      NVARCHAR(100) OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  BEGIN TRY
    IF EXISTS(
        SELECT 1 FROM documentos_autores
        WHERE documento_id = @documento_id AND autor_id = @autor_id
    )
    BEGIN
        SET @resultado = 0;
        SET @mensaje   = N'La relación autor-documento ya existe';
        RETURN;
    END

    INSERT INTO documentos_autores(documento_id, autor_id)
    VALUES(@documento_id, @autor_id);

    SET @resultado = 1;
    SET @mensaje   = N'Autor asociado al documento correctamente';
  END TRY
  BEGIN CATCH
    SET @resultado = 0;
    SET @mensaje   = ERROR_MESSAGE();
  END CATCH;
END;
GO

CREATE PROCEDURE sp_eliminar_autor_documento
  @documento_id INT,
  @autor_id     INT,
  @resultado    BIT OUTPUT,
  @mensaje      NVARCHAR(100) OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  BEGIN TRY
    DELETE FROM documentos_autores
    WHERE documento_id = @documento_id
      AND autor_id = @autor_id;

    SET @resultado = 1;
    SET @mensaje   = N'Relación autor-documento eliminada correctamente';
  END TRY
  BEGIN CATCH
    SET @resultado = 0;
    SET @mensaje   = ERROR_MESSAGE();
  END CATCH;
END;
GO

CREATE PROCEDURE sp_obtener_autores_documento
    @documento_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        a.id,
        a.nombre,
        a.biografia,
        a.nacionalidad,
        a.fecha_registro
    FROM autores a
    INNER JOIN documentos_autores da ON a.id = da.autor_id
    WHERE da.documento_id = @documento_id
    ORDER BY a.nombre;
END
GO

CREATE PROCEDURE sp_obtener_autores_no_asociados
    @documento_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        a.id,
        a.nombre,
        a.biografia,
        a.nacionalidad,
        a.fecha_registro
    FROM autores a
    WHERE a.id NOT IN (
        SELECT autor_id 
        FROM documentos_autores 
        WHERE documento_id = @documento_id
    )
    ORDER BY a.nombre;
END
GO

CREATE PROCEDURE sp_asignar_multiple_autores_documento
    @documento_id INT,
    @autor_ids VARCHAR(MAX), 
    @resultado    BIT OUTPUT,
    @mensaje      NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        DECLARE @AutorIDs TABLE (id INT);
        INSERT INTO @AutorIDs (id)
        SELECT value FROM STRING_SPLIT(@autor_ids, ',');
        
        INSERT INTO documentos_autores (documento_id, autor_id)
        SELECT @documento_id, id
        FROM @AutorIDs
        WHERE id NOT IN (
            SELECT autor_id 
            FROM documentos_autores 
            WHERE documento_id = @documento_id
        );
        
        SET @resultado = 1;
        SET @mensaje = N'Autores asignados correctamente';
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SET @resultado = 0;
        SET @mensaje = ERROR_MESSAGE();
    END CATCH;
END
GO

-- Documento Categorias

CREATE PROCEDURE sp_agregar_categoria_documento
  @documento_id INT,
  @categoria_id INT,
  @resultado    BIT OUTPUT,
  @mensaje      NVARCHAR(100) OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  BEGIN TRY
    IF EXISTS(
        SELECT 1 FROM documentos_categorias
        WHERE documento_id = @documento_id AND categoria_id = @categoria_id
    )
    BEGIN
        SET @resultado = 0;
        SET @mensaje   = N'La relación categoría-documento ya existe';
        RETURN;
    END

    INSERT INTO documentos_categorias(documento_id, categoria_id)
    VALUES(@documento_id, @categoria_id);

    SET @resultado = 1;
    SET @mensaje   = N'Categoría asociada al documento correctamente';
  END TRY
  BEGIN CATCH
    SET @resultado = 0;
    SET @mensaje   = ERROR_MESSAGE();
  END CATCH;
END;
GO

CREATE PROCEDURE sp_eliminar_categoria_documento
  @documento_id INT,
  @categoria_id INT,
  @resultado    BIT OUTPUT,
  @mensaje      NVARCHAR(100) OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  BEGIN TRY
    DELETE FROM documentos_categorias
    WHERE documento_id = @documento_id
      AND categoria_id = @categoria_id;

    SET @resultado = 1;
    SET @mensaje   = N'Relación categoría-documento eliminada correctamente';
  END TRY
  BEGIN CATCH
    SET @resultado = 0;
    SET @mensaje   = ERROR_MESSAGE();
  END CATCH;
END;
GO

CREATE PROCEDURE sp_obtener_categorias_documento
    @documento_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        c.id,
        c.nombre,
        c.descripcion,
        c.estado,
        c.fecha_registro
    FROM categorias c
    INNER JOIN documentos_categorias dc ON c.id = dc.categoria_id
    WHERE dc.documento_id = @documento_id
    AND c.estado = 'activo' 
    ORDER BY c.nombre;
END
GO

CREATE PROCEDURE sp_asignar_multiple_categorias_documento
    @documento_id INT,
    @categoria_ids VARCHAR(MAX),
    @resultado    BIT OUTPUT,
    @mensaje      NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        DECLARE @CategoriaIDs TABLE (id INT);
        INSERT INTO @CategoriaIDs (id)
        SELECT value FROM STRING_SPLIT(@categoria_ids, ',');
        
        INSERT INTO documentos_categorias (documento_id, categoria_id)
        SELECT @documento_id, id
        FROM @CategoriaIDs
        WHERE id NOT IN (
            SELECT categoria_id 
            FROM documentos_categorias 
            WHERE documento_id = @documento_id
        );
        
        SET @resultado = 1;
        SET @mensaje = N'Categorías asignadas correctamente';
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SET @resultado = 0;
        SET @mensaje = ERROR_MESSAGE();
    END CATCH;
END
GO

-- Favoritos

CREATE PROCEDURE sp_agregar_favorito
    @usuario_id INT,
    @documento_id INT,
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS(
        SELECT 1 FROM favoritos
        WHERE usuario_id = @usuario_id AND documento_id = @documento_id
    )
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Ya existe el favorito';
        RETURN;
    END

    INSERT INTO favoritos(usuario_id, documento_id)
    VALUES (@usuario_id, @documento_id);

    SET @resultado = 1;
    SET @mensaje = 'Se ha agregado el favorito correctamente';
END
GO

CREATE PROCEDURE sp_eliminar_favorito
    @usuario_id INT,
    @documento_id INT,
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(
        SELECT 1 FROM favoritos
        WHERE usuario_id = @usuario_id AND documento_id = @documento_id
    )
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'El favorito no existe';
        RETURN;
    END

    DELETE FROM favoritos
    WHERE usuario_id = @usuario_id AND documento_id = @documento_id;

    SET @resultado = 1;
    SET @mensaje = 'Se ha eliminado el favorito correctamente';
END
GO

CREATE PROCEDURE sp_obtener_favoritos_por_usuario
    @usuario_id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT f.usuario_id,
           f.documento_id,
           f.fecha,
           d.titulo,
           d.tipo,
           d.status
    FROM favoritos f
    INNER JOIN documentos d ON f.documento_id = d.id
    WHERE f.usuario_id = @usuario_id;
END
GO

CREATE PROCEDURE sp_obtener_favoritos_por_documento
    @documento_id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT f.usuario_id,
           f.documento_id,
           f.fecha,
           u.nombre AS nombre_usuario,
           u.email
    FROM favoritos f
    INNER JOIN usuarios u ON f.usuario_id = u.id
    WHERE f.documento_id = @documento_id;
END
GO

CREATE PROCEDURE sp_obtener_categorias_no_asociadas
    @documento_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        c.id,
        c.nombre,
        c.descripcion,
        c.estado,
        c.fecha_registro
    FROM categorias c
    WHERE c.estado = 'activo'
    AND c.id NOT IN (
        SELECT categoria_id 
        FROM documentos_categorias 
        WHERE documento_id = @documento_id
    )
    ORDER BY c.nombre;
END
GO

-- Documentos con todas las relaciones
CREATE PROCEDURE sp_obtener_documento_completo
    @documento_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        d.*,
        u.nombre AS nombre_usuario
    FROM documentos d
    LEFT JOIN usuarios u ON d.subido_por = u.id
    WHERE d.id = @documento_id;
    
    EXEC sp_obtener_autores_documento @documento_id;
    
    EXEC sp_obtener_categorias_documento @documento_id;
END
GO

--Estadisticas de Relaciones
CREATE PROCEDURE sp_obtener_estadisticas_relaciones
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Documentos sin autores
    SELECT 
        COUNT(DISTINCT d.id) AS documentos_sin_autores
    FROM documentos d
    LEFT JOIN documentos_autores da ON d.id = da.documento_id
    WHERE da.documento_id IS NULL;
    
    -- Documentos sin categorías
    SELECT 
        COUNT(DISTINCT d.id) AS documentos_sin_categorias
    FROM documentos d
    LEFT JOIN documentos_categorias dc ON d.id = dc.documento_id
    WHERE dc.documento_id IS NULL;
    
    -- Promedio de autores por documento
    SELECT 
        AVG(autor_count) AS promedio_autores_por_documento
    FROM (
        SELECT documento_id, COUNT(*) AS autor_count
        FROM documentos_autores
        GROUP BY documento_id
    ) AS autores_por_doc;
    
    -- Promedio de categorías por documento
    SELECT 
        AVG(categoria_count) AS promedio_categorias_por_documento
    FROM (
        SELECT documento_id, COUNT(*) AS categoria_count
        FROM documentos_categorias
        GROUP BY documento_id
    ) AS categorias_por_doc;
END
GO

-- Me Gustas

CREATE PROCEDURE sp_agregar_me_gusta
    @usuario_id INT,
    @documento_id INT,
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS(
        SELECT 1 FROM me_gusta
        WHERE usuario_id = @usuario_id AND documento_id = @documento_id
    )
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'Ya existe el me gusta';
        RETURN;
    END

    INSERT INTO me_gusta(usuario_id, documento_id)
    VALUES (@usuario_id, @documento_id);

    SET @resultado = 1;
    SET @mensaje = 'Se ha agregado el me gusta correctamente';
END
GO

CREATE PROCEDURE sp_eliminar_me_gusta
    @usuario_id INT,
    @documento_id INT,
    @resultado BIT OUTPUT,
    @mensaje VARCHAR(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(
        SELECT 1 FROM me_gusta
        WHERE usuario_id = @usuario_id AND documento_id = @documento_id
    )
    BEGIN
        SET @resultado = 0;
        SET @mensaje = 'El me gusta no existe';
        RETURN;
    END

    DELETE FROM me_gusta
    WHERE usuario_id = @usuario_id AND documento_id = @documento_id;

    SET @resultado = 1;
    SET @mensaje = 'Se ha eliminado el me gusta correctamente';
END
GO

CREATE PROCEDURE sp_obtener_me_gusta_por_usuario
    @usuario_id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT mg.usuario_id,
           mg.documento_id,
           mg.fecha_registro,
           d.titulo,
           d.tipo,
           d.status
    FROM me_gusta mg
    INNER JOIN documentos d ON mg.documento_id = d.id
    WHERE mg.usuario_id = @usuario_id;
END
GO

CREATE PROCEDURE sp_obtener_me_gusta_por_documento
    @documento_id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT mg.usuario_id,
           mg.documento_id,
           mg.fecha_registro,
           u.nombre AS nombre_usuario,
           u.email
    FROM me_gusta mg
    INNER JOIN usuarios u ON mg.usuario_id = u.id
    WHERE mg.documento_id = @documento_id;
END
GO


-- Documentos con el usuario que los subió
CREATE VIEW v_DocumentosConUsuario
AS
SELECT 
    d.id,
    d.titulo,
    d.descripcion,
    d.tipo,
    d.status,
    d.fecha_registro,
    u.id AS usuario_id,
    u.nombre AS nombre_usuario,
    u.email
FROM documentos d
INNER JOIN usuarios u ON d.subido_por = u.id;
GO

-- Documentos con sus categorías
CREATE VIEW v_DocumentosConCategorias
AS
SELECT DISTINCT
    d.id AS documento_id,
    d.titulo,
    c.id AS categoria_id,
    c.nombre AS categoria_nombre
FROM documentos d
INNER JOIN documentos_categorias dc ON d.id = dc.documento_id
INNER JOIN categorias c ON dc.categoria_id = c.id;
GO

-- Resumen de documentos con totales de me gusta y favoritos
CREATE VIEW v_ResumenDocumentos
AS
SELECT 
    d.id,
    d.titulo,
    d.tipo,
    d.status,
    d.lenguaje,
    u.nombre AS subido_por_nombre,
    COUNT(DISTINCT mg.usuario_id) AS total_me_gusta,
    COUNT(DISTINCT f.usuario_id) AS total_favoritos
FROM documentos d
LEFT JOIN usuarios u ON d.subido_por = u.id
LEFT JOIN me_gusta mg ON d.id = mg.documento_id
LEFT JOIN favoritos f ON d.id = f.documento_id
GROUP BY 
    d.id, d.titulo, d.tipo, d.status, d.lenguaje, u.nombre;
GO


-- Total de me gusta de un documento
CREATE FUNCTION fn_TotalMeGustaDocumento (@documento_id INT)
RETURNS INT
AS
BEGIN
    DECLARE @total INT;

    SELECT @total = COUNT(*)
    FROM me_gusta
    WHERE documento_id = @documento_id;

    RETURN ISNULL(@total, 0);
END;
GO

-- Popularidad de un documento
CREATE FUNCTION fn_PopularidadDocumento (@documento_id INT)
RETURNS INT
AS
BEGIN
    DECLARE @likes INT, @favoritos INT;

    SELECT @likes = COUNT(*) FROM me_gusta WHERE documento_id = @documento_id;
    SELECT @favoritos = COUNT(*) FROM favoritos WHERE documento_id = @documento_id;

    RETURN ISNULL(@likes,0) + ISNULL(@favoritos,0);
END;
GO



SELECT * FROM usuarios;
SELECT * FROM autores
SELECT * FROM documentos;
GO

INSERT INTO usuarios (nombre, email, password, telefono, direccion, tipo, estado)
VALUES ('BiblioNet', 'proyecttect@gmail.com', 'Sijlo75', '79125691', 'El Salvador, San Miguel', 'admin', 1);
GO