# BrotatoWeb

BrotatoWeb es un catálogo web de personajes del videojuego **Brotato**. Puedes buscar personajes por nombre y consultar sus requisitos de desbloqueo, ventajas, desventajas y armas iniciales. Las fichas distinguen las armas fijas de las que puedes elegir al empezar una partida.

[Abrir BrotatoWeb en Render](https://brotato-web.onrender.com/)

## Tecnologías

| Tecnología | Uso en el proyecto |
| --- | --- |
| **React 19, JavaScript (JSX) y CSS** | Interfaz del catálogo, buscador y fichas de personajes. |
| **Vite 7 y Node.js** | Servidor de desarrollo y compilación del frontend. |
| **C# y ASP.NET Core** | API que devuelve los personajes en JSON y servidor que entrega los archivos del frontend. El proyecto local apunta a .NET 8. |
| **Razor Pages** | Vista clásica del catálogo, generada en el servidor. |
| **PostgreSQL en Neon y Npgsql** | Neon aloja los datos de personajes y armas. El backend consulta esos datos mediante Npgsql. |
| **Docker y Render** | El Dockerfile compila el frontend con Node.js 24 y publica el backend para .NET 10. `render.yaml` configura el servicio web en Render. |

## Cómo funciona

La interfaz de React consulta `GET /api/personajes`. El backend reúne los datos de cada personaje y sus armas iniciales en PostgreSQL. React usa esa respuesta para mostrar las fichas y filtrar los resultados mientras escribes.

| Ruta | Contenido |
| --- | --- |
| `/` | Catálogo principal en React. |
| `/catalogo-clasico` | Vista del catálogo en Razor Pages. |
| `/api/personajes` | Datos de personajes y armas iniciales en JSON. |

## Ejecutar en local

### Con Docker Compose en Windows

Abre Docker Desktop con contenedores Linux. La primera vez, configura `DATABASE_URL` en los secretos de usuario de .NET como se indica abajo. Si ya configuraste Neon para este proyecto, Compose reutiliza esos secretos en modo de solo lectura.

Desde la raíz del repositorio, inicia la API y el frontend en segundo plano con un solo comando.

```powershell
docker compose up -d --build
```

Abre [http://localhost:5173](http://localhost:5173). Vite redirige las peticiones a `/api` al contenedor de ASP.NET Core. Vite y `dotnet watch` detectan los cambios en el código al guardar. Repite el comando de arranque cuando cambien las dependencias.

Usa `docker compose logs -f` para consultar los registros y `docker compose down` para detener los dos servicios.

### Con .NET y Node.js instalados

Necesitas el SDK de .NET 8, Node.js 20.19 o posterior dentro de la rama 20, o Node.js 22.12 o posterior, y una base de datos PostgreSQL en Neon con los datos del catálogo.

1. Prepara la base de datos con las tablas `public.personajes`, `public.armas_iniciales` y `public.personajes_armas_iniciales`. Los scripts SQL de creación y carga no se incluyen en el repositorio. La consulta en [Catalogo.cs](Catalogo.cs) indica las columnas requeridas.
2. Desde la raíz del repositorio, guarda la URL de conexión de Neon en los secretos locales de .NET. Sustituye el valor de ejemplo por el que aparece en **Connect** en Neon.

   ```powershell
   dotnet user-secrets set DATABASE_URL 'postgresql://usuario:contrasena@host/base_de_datos'
   ```

3. Instala las dependencias, compila el frontend y levanta el servidor.

   ```powershell
   npm --prefix ClientApp ci
   npm --prefix ClientApp run build
   dotnet run --launch-profile BrotatoWeb
   ```

4. Abre [http://localhost:5168](http://localhost:5168).

Para trabajar con recarga automática en el frontend, mantén ASP.NET Core corriendo en el puerto `5168` y ejecuta `npm --prefix ClientApp run dev` en otra terminal. Abre la dirección que muestre Vite, que redirige las solicitudes a `/api` al backend local.

## Despliegue en Render

El servicio definido en `render.yaml` se construye con el Dockerfile del repositorio y comprueba su estado en `/`. Configura `DATABASE_URL` en las variables de entorno del servicio con la URL de la base de datos de Neon que contiene el catálogo.
