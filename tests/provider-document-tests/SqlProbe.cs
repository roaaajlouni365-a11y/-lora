using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

internal static class SqlProbe
{
 public static async Task Run()
 {
  var config=new ConfigurationBuilder().SetBasePath(Path.GetFullPath("Web")).AddJsonFile("appsettings.json",optional:true).AddJsonFile("appsettings.Development.json",optional:true).AddUserSecrets("0eb29969-423f-4295-b209-c4a4e2bbe23b").AddEnvironmentVariables().Build();
  var connection=config.GetConnectionString("EventBox");if(string.IsNullOrWhiteSpace(connection))throw new Exception("SQL test blocked: missing connection configuration.");
  var options=new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(connection).Options;
  var id=Guid.NewGuid().ToString("N");var scope="qa-provider-documents:"+id;
  // Unowned isolated rows never belong to any customer and cannot appear in an application list.
  try{
   await using(var db=new AppDbContext(options)){
    db.ClientRecords.AddRange(new ClientRecord{Key=ProviderDocumentFiles.MetadataKey,Scope=scope,ItemId=id,Json="{\"name\":\"QA document persistence test.pdf\",\"type\":\"application/pdf\",\"size\":7}",CreatedAt=DateTime.UtcNow,UpdatedAt=DateTime.UtcNow},new ClientRecord{Key=ProviderDocumentFiles.ContentKey,Scope=scope,ItemId=id,Json="{\"base64\":\"UUEgdGVzdA==\"}",CreatedAt=DateTime.UtcNow,UpdatedAt=DateTime.UtcNow});
    await db.SaveChangesAsync();
   }
   await using(var fresh=new AppDbContext(options)){
    var rows=await fresh.ClientRecords.AsNoTracking().Where(r=>r.Scope==scope&&r.ItemId==id&&r.OwnerUserId==null).ToListAsync();
    if(rows.Count!=2||!rows.Any(r=>r.Key==ProviderDocumentFiles.ContentKey&&r.Json.Contains("UUEgdGVzdA==")))throw new Exception("SQL persisted content verification failed.");
    Console.WriteLine("PASS: document metadata and bytes persisted in SQL Server and read from a fresh EF Core context.");
   }
  }finally{
   await using var cleanup=new AppDbContext(options);
   var rows=await cleanup.ClientRecords.Where(r=>r.Scope==scope&&r.ItemId==id&&r.OwnerUserId==null).ToListAsync();cleanup.ClientRecords.RemoveRange(rows);await cleanup.SaveChangesAsync();
   if(await cleanup.ClientRecords.AnyAsync(r=>r.Scope==scope&&r.ItemId==id))throw new Exception("QA cleanup failed.");
   Console.WriteLine("PASS: only the two isolated SQL test rows were removed; no user/application records modified.");
  }
 }
}
