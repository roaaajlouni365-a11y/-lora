using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Infrastructure;

/// <summary>Registers the requested category in the existing table, without model seed/migration changes.</summary>
public static class ProductCategorySeeder
{
    public static async Task RunAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        await EnsureChocolateAsync(scope.ServiceProvider.GetRequiredService<AppDbContext>());
    }

    public static async Task EnsureChocolateAsync(AppDbContext db)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        await db.Database.ExecuteSqlRawAsync("DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource='elora:category-registration',@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=10000; IF @r<0 THROW 51000,'Category registration is busy.',1;");
        if (!await db.Categories.AnyAsync(c => c.Name == "Chocolate"))
        {
            db.Categories.Add(new Category
            {
                Name = "Chocolate", Description = "Chocolate gifts and sweet selections.", Icon = "fa-cookie-bite"
            });
            await db.SaveChangesAsync();
        }
        await transaction.CommitAsync();
    }
}
