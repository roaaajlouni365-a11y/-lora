using SkiaSharp;
using EventBox.Web.Services.Sync;

var passed = 0;
void Check(bool condition, string label) { if (!condition) throw new Exception("FAIL: " + label); Console.WriteLine("PASS: " + label); passed++; }
void Reject(string value, string label) { try { ProductImageProcessor.Normalize(value); } catch (SyncRejectedException) { Check(true,label); return; } throw new Exception("Accepted invalid upload: " + label); }
string Upload(SKEncodedImageFormat format, string mime, int width, int height, bool noise = false) {
    using var bitmap = new SKBitmap(width,height);
    if(noise) { var random=new Random(42);bitmap.Pixels=Enumerable.Range(0,width*height).Select(_=>new SKColor((byte)random.Next(256),(byte)random.Next(256),(byte)random.Next(256))).ToArray(); }
    else bitmap.Erase(new SKColor(110,30,40,128));
    using var image=SKImage.FromBitmap(bitmap);using var encoded=image.Encode(format,90);
    return $"data:{mime};base64,"+Convert.ToBase64String(encoded.ToArray());
}
foreach(var (format,mime) in new[]{(SKEncodedImageFormat.Jpeg,"image/jpeg"),(SKEncodedImageFormat.Png,"image/png"),(SKEncodedImageFormat.Webp,"image/webp")}) {
    var input=Upload(format,mime,2400,1200);
    var output=ProductImageProcessor.Normalize(input);
    using var decoded=SKBitmap.Decode(Convert.FromBase64String(output.Split(',')[1]));
    Check(output.StartsWith("data:image/webp;base64,")&&decoded.Width==1600&&decoded.Height==800,$"{mime}: decoded, compressed, aspect preserved and capped at 1600");
}
var portrait=ProductImageProcessor.Normalize(Upload(SKEncodedImageFormat.Png,"image/png",600,1800));
using(var decoded=SKBitmap.Decode(Convert.FromBase64String(portrait.Split(',')[1])))Check(decoded.Width==533&&decoded.Height==1600,"portrait aspect ratio");
var small=Upload(SKEncodedImageFormat.Png,"image/png",80,40);
using(var decoded=SKBitmap.Decode(Convert.FromBase64String(ProductImageProcessor.Normalize(small).Split(',')[1])))Check(decoded.Width==80&&decoded.Height==40&&decoded.GetPixel(10,10).Alpha<255,"small image not upscaled; transparency preserved");
var large=Upload(SKEncodedImageFormat.Png,"image/png",2400,1200,true);
var bytes=Convert.FromBase64String(large.Split(',')[1]);
Check(bytes.Length>2*1024*1024&&bytes.Length<ProductImageProcessor.MaxBytes,"real image between 2 MB and 10 MB generated");
Check(ProductImageProcessor.Normalize(large).Length<large.Length,"large real upload accepted and compressed");
Reject("data:image/png;base64,"+Convert.ToBase64String(new byte[ProductImageProcessor.MaxBytes+1]),"over 10 MB rejected");
Reject(small.Replace("image/png","image/jpeg"),"MIME and content mismatch rejected");
Reject("data:image/png;base64,"+Convert.ToBase64String("not an image"u8.ToArray()),"fake image content rejected");
Reject("data:image/png;base64,!!invalid!!","invalid base64 rejected");
Reject("data:image/png;base64,"+Convert.ToBase64String(Convert.FromBase64String(small.Split(',')[1])[..24]),"truncated image content rejected");
Reject("data:image/svg+xml;base64,PHN2Zy8+","SVG rejected");
Reject("javascript:alert(1)","unsafe image URL rejected");
Check(ProductImageProcessor.Normalize("/uploads/existing.jpg")=="/uploads/existing.jpg","existing image URL preserved");
var jpeg=Convert.FromBase64String(Upload(SKEncodedImageFormat.Jpeg,"image/jpeg",2400,1200).Split(',')[1]);
byte[] exif=[255,225,0,34,69,120,105,102,0,0,73,73,42,0,8,0,0,0,1,0,18,1,3,0,1,0,0,0,6,0,0,0,0,0,0,0];
var oriented=jpeg[..2].Concat(exif).Concat(jpeg[2..]).ToArray();
using(var decoded=SKBitmap.Decode(Convert.FromBase64String(ProductImageProcessor.Normalize("data:image/jpeg;base64,"+Convert.ToBase64String(oriented)).Split(',')[1])))Check(decoded.Width==800&&decoded.Height==1600,"JPEG EXIF orientation applied before metadata removal");
var fixtures=Path.Combine(Directory.GetCurrentDirectory(),"tests/product-image-tests/fixtures");Directory.CreateDirectory(fixtures);
File.WriteAllBytes(Path.Combine(fixtures,"large.png"),bytes);
File.WriteAllBytes(Path.Combine(fixtures,"small.png"),Convert.FromBase64String(small.Split(',')[1]));
File.WriteAllBytes(Path.Combine(fixtures,"landscape.jpg"),jpeg);
File.WriteAllBytes(Path.Combine(fixtures,"portrait.webp"),Convert.FromBase64String(Upload(SKEncodedImageFormat.Webp,"image/webp",600,1800).Split(',')[1]));
Console.WriteLine($"{passed} checks passed; no database access or business records created.");

namespace EventBox.Web.Services.Sync { public sealed class SyncRejectedException(string message):Exception(message); }
