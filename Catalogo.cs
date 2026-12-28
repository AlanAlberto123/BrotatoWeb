using Npgsql;

namespace BrotatoWeb;

public sealed class Catalogo : IAsyncDisposable
{
    private readonly NpgsqlDataSource? fuente;

    public string? ErrorConfiguracion { get; }

    public Catalogo(IConfiguration configuracion)
    {
        var valor = configuracion["DATABASE_URL"]?.Trim();
        if (string.IsNullOrEmpty(valor))
        {
            ErrorConfiguracion = "Agrega DATABASE_URL en los secretos de usuario del proyecto.";
            return;
        }

        if (!Uri.TryCreate(valor, UriKind.Absolute, out var url)
            || url.Scheme is not ("postgresql" or "postgres")
            || string.IsNullOrEmpty(url.Host))
        {
            ErrorConfiguracion = "DATABASE_URL debe contener la URL de PostgreSQL que aparece en Connect en Neon.";
            return;
        }

        var credenciales = url.UserInfo.Split(':', 2);
        var baseDeDatos = Uri.UnescapeDataString(url.AbsolutePath.TrimStart('/'));
        if (credenciales.Length != 2 || credenciales.Any(string.IsNullOrEmpty)
            || string.IsNullOrEmpty(baseDeDatos) || url.Port is 0 or > 65535)
        {
            ErrorConfiguracion = "Copia la URL completa de Neon, incluidos el usuario, la contraseña y la base de datos.";
            return;
        }

        var cadena = new NpgsqlConnectionStringBuilder
        {
            Host = url.Host,
            Port = url.Port == -1 ? 5432 : url.Port,
            Database = baseDeDatos,
            Username = Uri.UnescapeDataString(credenciales[0]),
            Password = Uri.UnescapeDataString(credenciales[1]),
            SslMode = SslMode.VerifyFull,
            ChannelBinding = ChannelBinding.Require
        };
        fuente = NpgsqlDataSource.Create(cadena.ConnectionString);
    }

    public async Task<IReadOnlyList<Personaje>> ConsultarAsync(CancellationToken cancellationToken)
    {
        if (fuente is null)
        {
            throw new InvalidOperationException("La conexión a Neon todavía no está configurada.");
        }

        const string consulta = """
            SELECT p.id, p.nombre, p.imagen_url, p.desbloqueo, p.ventajas, p.desventajas,
                   p.armas_iniciales, a.nombre, a.imagen_url, pa.fija, pa.a_elegir
            FROM public.personajes AS p
            LEFT JOIN public.personajes_armas_iniciales AS pa ON pa.personaje_id = p.id
            LEFT JOIN public.armas_iniciales AS a ON a.nombre = pa.arma_nombre
            ORDER BY p.nombre, p.id, pa.fija DESC, a.nombre;
            """;

        await using var comando = fuente.CreateCommand(consulta);
        await using var filas = await comando.ExecuteReaderAsync(cancellationToken);
        var personajes = new Dictionary<int, Personaje>();
        while (await filas.ReadAsync(cancellationToken))
        {
            var id = filas.GetInt32(0);
            if (!personajes.TryGetValue(id, out var personaje))
            {
                personaje = new Personaje(
                    filas.GetString(1), LeerTexto(filas, 2), LeerTexto(filas, 3),
                    LeerTexto(filas, 4), LeerTexto(filas, 5), LeerTexto(filas, 6));
                personajes.Add(id, personaje);
            }

            if (!filas.IsDBNull(7))
            {
                personaje.Armas.Add(new ArmaInicial(
                    filas.GetString(7), LeerTexto(filas, 8), filas.GetBoolean(9), filas.GetBoolean(10)));
            }
        }

        return personajes.Values.ToArray();
    }

    public ValueTask DisposeAsync() => fuente?.DisposeAsync() ?? ValueTask.CompletedTask;

    private static string? LeerTexto(NpgsqlDataReader filas, int columna) =>
        filas.IsDBNull(columna) ? null : filas.GetString(columna);
}

public sealed record Personaje(
    string Nombre, string? ImagenUrl, string? Desbloqueo,
    string? Ventajas, string? Desventajas, string? ArmasTexto)
{
    public List<ArmaInicial> Armas { get; } = [];
}

public sealed record ArmaInicial(string Nombre, string? ImagenUrl, bool Fija, bool AElegir)
{
    public string Tipo => Fija
        ? AElegir ? "Fija y seleccionable" : "Fija"
        : "A elegir";
}
