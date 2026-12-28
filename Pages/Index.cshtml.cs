using Microsoft.AspNetCore.Mvc.RazorPages;
using Npgsql;

namespace BrotatoWeb.Pages;

public sealed class IndexModel(Catalogo catalogo) : PageModel
{
    public IReadOnlyList<Personaje> Personajes { get; private set; } = [];
    public string? Mensaje { get; private set; }

    public async Task OnGetAsync(CancellationToken cancellationToken)
    {
        if (catalogo.ErrorConfiguracion is { } error)
        {
            Mensaje = error;
            return;
        }

        try
        {
            Personajes = await catalogo.ConsultarAsync(cancellationToken);
        }
        catch (PostgresException ex) when (ex.SqlState is PostgresErrorCodes.UndefinedTable
            or PostgresErrorCodes.UndefinedColumn)
        {
            Mensaje = "Revisa que hayas ejecutado los tres archivos SQL del catálogo en la rama y la base de datos seleccionadas.";
            Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        }
        catch (NpgsqlException)
        {
            Mensaje = "No se pudo consultar Neon. Revisa la conexión, la base de datos y los permisos del rol.";
            Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        }
    }
}
