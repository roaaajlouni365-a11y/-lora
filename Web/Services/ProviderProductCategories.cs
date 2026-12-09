using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Sync;

namespace EventBox.Web.Services;

/// <summary>Submitted activities and the approval snapshot, kept in the existing SQL profile JSON column.</summary>
public static class ProviderProductCategories
{
    public const string RequestedKey = "requestedProductCategories", ApprovedKey = "approvedProductCategories";
    public static string[] Requested(ApplicationUser owner)
    {
        var json = Json.Parse(owner.ProfileJson);
        return json[RequestedKey] is JsonArray values ? Canonical(values) : Primary(owner);
    }
    public static string[] Approved(ApplicationUser owner)
    {
        if (owner.AppRole != AppRoles.ShopOwner || owner.AccountApprovalStatus != "Approved") return [];
        var json = Json.Parse(owner.ProfileJson);
        // Older approved applications have one stored business category, not permission for every category.
        return json[ApprovedKey] is JsonArray values ? Canonical(values) : Primary(owner);
    }
    static string[] Primary(ApplicationUser owner) => ProductProjector.CanonicalCategory(owner.ProviderProfile?.BusinessCategory) is { } category ? [category] : [];
    static string[] Canonical(JsonArray values) => values.Select(v => v?.GetValueKind() == System.Text.Json.JsonValueKind.String ? ProductProjector.CanonicalCategory(v.GetValue<string>()) : null).OfType<string>().Distinct().ToArray();
    public static void Submit(ApplicationUser owner, JsonArray? additional)
    {
        var requested = Primary(owner).ToList();
        if (additional != null)
        {
            SyncHelpers.Require(additional.Count <= 4 && Canonical(additional).Length == additional.Count, "Select valid, distinct product activities.");
            requested.AddRange(Canonical(additional));
        }
        var json = Json.Parse(owner.ProfileJson);
        json[RequestedKey] = new JsonArray(requested.Distinct().Select(v => (JsonNode?)JsonValue.Create(v)).ToArray());
        json.Remove(ApprovedKey);
        owner.ProfileJson = json.ToJsonString();
    }
    public static void Approve(ApplicationUser owner)
    {
        var json = Json.Parse(owner.ProfileJson);
        json[ApprovedKey] = new JsonArray(Requested(owner).Select(v => (JsonNode?)JsonValue.Create(v)).ToArray());
        owner.ProfileJson = json.ToJsonString();
    }
    public static bool CanAssign(ApplicationUser owner, string? category) => category != null && Approved(owner).Contains(category);
}
