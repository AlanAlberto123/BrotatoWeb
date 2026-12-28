using Npgsql;

namespace BrotatoWeb;

public static class ApiPersonajes
{
    public static async Task<IResult> ConsultarAsync(Catalogo catalogo, CancellationToken cancellationToken)
    {
        if (catalogo.ErrorConfiguracion is { } configuracion)
        {
            return Results.Problem(configuracion, statusCode: StatusCodes.Status503ServiceUnavailable);
        }

        try
        {
            var personajes = await catalogo.ConsultarAsync(cancellationToken);
            return Results.Ok(personajes);
        }
        catch (PostgresException ex) when (ex.SqlState is PostgresErrorCodes.UndefinedTable
            or PostgresErrorCodes.UndefinedColumn)
        {
            return Results.Problem(
                "Comprueba que los tres archivos SQL se ejecutaron en la rama y la base de datos configuradas.",
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }
        catch (NpgsqlException)
        {
            return Results.Problem(
                "No se pudo consultar Neon. Revisa la conexión, la base de datos y los permisos del rol.",
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }
    }
}
