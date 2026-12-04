# Élora

Gifts and celebration services platform built with ASP.NET Core MVC, C#, Entity Framework Core and SQL Server.

## Running the application

The active application is `Web/EventBox.Web.csproj`. Open `EventBox.sln` in Visual Studio with the .NET 10 SDK installed.

Configure your own SQL Server connection with .NET User Secrets for the Web project, then apply the EF Core migrations to your local database. Start the Web project and open the URL shown by Visual Studio.

AI gift recommendations use the existing Ollama integration. Configure the local Ollama server and model in your development settings when using that feature.

## Project structure

- `Web/`: MVC application, APIs, EF Core models and migrations, and current web assets.
- `ui/`: frontend component build sources.
- `tests/` and `docs/`: existing tests and project notes.
- Role folders at the repository root retain the original frontend source; use the MVC application for backend-backed functionality.

Local accounts, private runtime data, outgoing mail, database files and build artifacts are excluded from version control. SQL Server records are not included in this repository. Some historical notes describe earlier development stages.
