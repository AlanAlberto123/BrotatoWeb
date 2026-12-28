using BrotatoWeb;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorPages();
builder.Services.AddSingleton<Catalogo>();

var app = builder.Build();
app.UseStaticFiles();
app.MapRazorPages();

app.MapGet("/", (IWebHostEnvironment entorno) =>
{
    var portada = Path.Combine(entorno.WebRootPath, "catalogo-react", "index.html");
    return File.Exists(portada)
        ? Results.File(portada, "text/html; charset=utf-8")
        : Results.Problem("Compila el frontend con npm run build en ClientApp.", statusCode: 503);
});

app.MapGet("/api/personajes", ApiPersonajes.ConsultarAsync);
app.Run();
