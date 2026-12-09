using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using SkiaSharp;
using System.Text;
var count=0;
void Check(bool ok,string label){if(!ok)throw new Exception(label);Console.WriteLine("PASS: "+label);count++;}
void Reject(string name,string mime,byte[] bytes,string label){try{ProviderDocumentFiles.Validate(name,mime,bytes);}catch(SyncRejectedException){Check(true,label);return;}throw new Exception("Unexpected acceptance: "+label);}
var pdf=Encoding.ASCII.GetBytes("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n");
Check(ProviderDocumentFiles.Validate("license.pdf","application/pdf",pdf)=="application/pdf","PDF signature and complete end marker");
Reject("license.pdf","application/pdf",Encoding.ASCII.GetBytes("%PDF-1.4 damaged"),"incomplete PDF rejected");
Reject("license.pdf","application/pdf",Encoding.ASCII.GetBytes("executable content"),"disguised file rejected");
Reject("license.html","text/html",pdf,"active HTML file rejected");
Reject("license.pdf","image/png",pdf,"extension/MIME mismatch rejected");
Reject("license.pdf","application/pdf",new byte[ProviderDocumentFiles.MaxBytes+1],"over 10 MB rejected");
Reject("license.pdf","application/pdf",[],"empty upload rejected");
foreach(var item in new[]{(SKEncodedImageFormat.Png,"png","image/png"),(SKEncodedImageFormat.Jpeg,"jpg","image/jpeg"),(SKEncodedImageFormat.Webp,"webp","image/webp")}){
 using var bitmap=new SKBitmap(40,20);bitmap.Erase(SKColors.White);using var image=SKImage.FromBitmap(bitmap);using var data=image.Encode(item.Item1,90);var bytes=data.ToArray();
 Check(ProviderDocumentFiles.Validate("license."+item.Item2,item.Item3,bytes)==item.Item3,item.Item2+" real decoded image accepted");
 Reject("license."+item.Item2,item.Item3,bytes[..Math.Min(20,bytes.Length)],item.Item2+" truncated image rejected");
}
// Registration rejects invalid files before account/database creation.
var registration=new AccountService(null!,null!,null!);
foreach(var item in new[]{("license.pdf","application/pdf",Array.Empty<byte>()),("license.png","image/png",pdf),("license.pdf","application/pdf",Encoding.ASCII.GetBytes("not PDF")),("license.pdf","application/pdf",new byte[ProviderDocumentFiles.MaxBytes+1])}){
 var rejected=await registration.RegisterCoordinatorAsync(new System.Text.Json.Nodes.JsonObject(),item.Item1,item.Item2,item.Item3);
 Check(!rejected.Ok,"coordinator registration rejects missing, non-PDF, disguised or oversized document before database work");
}
var missingFields=await registration.RegisterCoordinatorAsync(new System.Text.Json.Nodes.JsonObject(),"portfolio.pdf","application/pdf",pdf);
Check(!missingFields.Ok,"valid document does not bypass required registration fields");
Console.WriteLine($"{count} validation checks passed. No database writes or business records.");
if(args.Contains("--sql-probe"))await SqlProbe.Run();
