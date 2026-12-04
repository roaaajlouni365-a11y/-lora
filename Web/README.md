# EventBox.Web — Lamma / Event Box on ASP.NET Core MVC (.NET 10)

Open `..\EventBox.sln` in Visual Studio, set **EventBox.Web** as start-up project, profile **http**.

```powershell
dotnet user-secrets set "ConnectionStrings:EventBox" "Server=localhost;Database=LammaEventBox_Dev;Trusted_Connection=True;TrustServerCertificate=True"
dotnet user-secrets set "Bootstrap:AdminEmail" "you@example.com"
dotnet user-secrets set "Bootstrap:AdminPassword" "a-long-local-password"
dotnet tool restore
dotnet ef database update
dotnet run --launch-profile http
```

Then open http://localhost:5050. Package Manager Console alternative: `Update-Database`.

* Pages: `Areas/*/Views/Pages` (generated from the approved HTML by `node tools/convert-pages.cjs`;
  `--check` verifies they still match). They are served at their original URLs.
* Data: SQL Server through EF Core 10 (`Data/`), Identity with roles Customer, ShopOwner,
  EventCoordinator, Admin. The browser bridge `wwwroot/js/eventbox-server-bridge.js` connects the
  unchanged page scripts to `/{area}/api/...`.
* Full details, entity list, what is not wired yet and the design checks: `../docs/MIGRATION-REPORT.md`.
