using System.Text.Json.Nodes;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
namespace EventBox.Web.Controllers.Api;
[Route("{areaPrefix:regex(^Customer$)}/api/cart")]
[RequestSizeLimit(32768)]
[Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("cart")]
public sealed class MarketplaceCartApiController(AccountService accounts,SyncService sync,IAntiforgery antiforgery,MarketplaceCartService carts):AreaApiController(accounts,sync,antiforgery)
{
    async Task<IActionResult> Reply(JsonObject result, EventBox.Web.Data.Entities.ApplicationUser? user){if(user!=null){result["keys"]=await KeysAsync(user,"eb.cart."+user.Id);var guest=await carts.GetAsync(HttpContext,null);if(guest["items"]!.AsArray().Count>0)result["pendingGuest"]=guest;}return Ok(result);}
    [HttpGet] public async Task<IActionResult> Get(){IssueXsrfToken();Response.Headers.CacheControl="no-store";var user=await CurrentUserAsync();if(user!=null&&user.AppRole!="Customer")return Forbid();return await Reply(await carts.GetAsync(HttpContext,user),user);}
    [HttpPost] public async Task<IActionResult> Change([FromBody]JsonObject request){Response.Headers.CacheControl="no-store";var user=await CurrentUserAsync();if(user!=null&&user.AppRole!="Customer")return Forbid();try{if(request["target"]?.GetValue<string>()=="guest"){if(user==null)return Unauthorized();await carts.ChangeAsync(HttpContext,null,request);return await Reply(await carts.GetAsync(HttpContext,user),user);}return await Reply(await carts.ChangeAsync(HttpContext,user,request),user);}catch(SyncRejectedException e){return BadRequest(new {ok=false,message=e.Message});}}
    [HttpPost("merge")] public async Task<IActionResult> Merge(){Response.Headers.CacheControl="no-store";var user=await CurrentUserAsync();if(user?.AppRole!="Customer")return Unauthorized(new{ok=false,message="Please sign in as a customer."});try{return await Reply(await carts.MergeAsync(HttpContext,user),user);}catch(SyncRejectedException e){return BadRequest(new{ok=false,message="Your guest cart is preserved, but cannot be merged yet: "+e.Message});}}
}
