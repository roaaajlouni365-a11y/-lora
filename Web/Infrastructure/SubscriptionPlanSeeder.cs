using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Infrastructure;

/// <summary>Creates the platform's subscription plans once, with the prices the pages have always shown
/// (Starter 10 JD / Growth 25 JD per 30 days for providers, Plus 24.99 JD per year for customers).
/// Runs only when the plans table is empty, so it never overwrites plans an Admin has edited.</summary>
public static class SubscriptionPlanSeeder
{
    public static async Task RunAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (await db.SubscriptionPlans.AnyAsync()) return;

        static SubscriptionPlan Plan(string key, string audience, string name, decimal price, short days, int order, string description, params string[] features) => new()
        {
            PlanKey = key, Audience = audience, Name = name, Price = price, Currency = "JOD", DurationDays = days, SortOrder = order,
            Description = description, Status = "Active",
            Features = features.Select((f, i) => new SubscriptionPlanFeature { PlanKey = key, Text = f, SortOrder = i }).ToList()
        };

        db.SubscriptionPlans.AddRange(
            Plan("starter", "Provider", "Starter", 10m, 30, 1, "For shops and coordinators getting started.", "Product listings", "Order management"),
            Plan("growth", "Provider", "Growth", 25m, 30, 2, "For growing businesses that want insights.", "Analytics", "Priority support"),
            Plan("plus", "Customer", "Elora Plus", 24.99m, 365, 3, "Yearly membership for customers.",
                "Everything included in Free", "Annual occasion reminders", "30, 14, 7 and 1 day alerts", "Personalized recipient profiles",
                "Enhanced AI gift suggestions", "Saved occasion preferences", "Faster planning for repeated occasions"));
        await db.SaveChangesAsync();
    }
}
