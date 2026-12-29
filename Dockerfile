FROM node:24-bookworm-slim AS frontend-dev
WORKDIR /src/ClientApp
COPY ClientApp/package.json ClientApp/package-lock.json ./
RUN npm ci --no-fund
COPY ClientApp/ ./

FROM frontend-dev AS frontend
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS api-dev
WORKDIR /src
COPY BrotatoWeb.csproj ./
RUN dotnet restore BrotatoWeb.csproj

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY BrotatoWeb.csproj ./
RUN dotnet restore BrotatoWeb.csproj -p:TargetFramework=net10.0
COPY . .
COPY --from=frontend /src/wwwroot/catalogo-react ./wwwroot/catalogo-react
RUN dotnet publish BrotatoWeb.csproj --configuration Release --no-restore \
    -p:TargetFramework=net10.0 -p:UseAppHost=false --output /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_HTTP_PORTS=10000
EXPOSE 10000
COPY --from=build /out/ ./
USER $APP_UID
ENTRYPOINT ["dotnet", "BrotatoWeb.dll"]
