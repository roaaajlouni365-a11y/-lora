using SkiaSharp;
using EventBox.Web.Services.Sync;

namespace EventBox.Web.Services;

public static class ProviderDocumentFiles
{
    public const int MaxBytes = 10 * 1024 * 1024;
    public const int MaxFiles = 5;
    public const string MetadataKey = "provider.documents", ContentKey = "provider.document.content";
    public static string Validate(string name, string mime, byte[] bytes)
    {
        var expected = Path.GetExtension(name).ToLowerInvariant() switch
        { ".pdf" => "application/pdf", ".jpg" or ".jpeg" => "image/jpeg", ".png" => "image/png", ".webp" => "image/webp", _ => "" };
        SyncHelpers.Require(expected.Length > 0 && mime == expected, "Choose a PDF, JPG, JPEG, PNG or WebP document.");
        SyncHelpers.Require(bytes.Length > 0 && bytes.Length <= MaxBytes, "Each document must be 10 MB or smaller.");
        Threads.ValidateFile(bytes, expected);
        if (expected == "application/pdf")
            SyncHelpers.Require(System.Text.Encoding.ASCII.GetString(bytes.AsSpan(Math.Max(0, bytes.Length - 1024))).Contains("%%EOF"), "This PDF is incomplete or damaged.");
        else
        {
            using var data = SKData.CreateCopy(bytes);
            using var codec = SKCodec.Create(data);
            SyncHelpers.Require(codec != null && (long)codec.Info.Width * codec.Info.Height <= 40_000_000, "Choose a readable image of 40 megapixels or less.");
            var actual = codec!.EncodedFormat switch { SKEncodedImageFormat.Jpeg => "image/jpeg", SKEncodedImageFormat.Png => "image/png", SKEncodedImageFormat.Webp => "image/webp", _ => "" };
            SyncHelpers.Require(actual == expected, "The document content does not match its file type.");
            using var bitmap = new SKBitmap(new SKImageInfo(codec.Info.Width, codec.Info.Height, SKColorType.Rgba8888, SKAlphaType.Premul));
            SyncHelpers.Require(codec.GetPixels(bitmap.Info, bitmap.GetPixels()) == SKCodecResult.Success, "This image is incomplete or damaged.");
        }
        return expected;
    }
}
