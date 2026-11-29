FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
USER app
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["Directory.Packages.props", "./"]
COPY ["TeeTimeTally.API/TeeTimeTally.API.csproj", "TeeTimeTally.API/"]
RUN dotnet restore "./TeeTimeTally.API/TeeTimeTally.API.csproj"
COPY ["TeeTimeTally.API/", "TeeTimeTally.API/"]
WORKDIR "/src/TeeTimeTally.API"
RUN dotnet publish "./TeeTimeTally.API.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TeeTimeTally.API.dll"]
