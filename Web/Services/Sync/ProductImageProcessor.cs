using SkiaSharp;

namespace EventBox.Web.Services.Sync;

/// <summary>Decodes untrusted product uploads and stores a bounded, metadata-free WebP.</summary>
public static class ProductImageProcessor
{
    public const int MaxBytes = 10 * 1024 * 1024;
    public const int MaxSide = 1600;
    public const int MaxDataUrlLength = ((MaxBytes + 2) / 3) * 4 + 40;

    public static string Normalize(string value)
    {
        if (!value.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
        {
            // Retain the existing URL-based image workflow, without fetching remote content.
            if (value.Length <= 4096 && (value.StartsWith('/') && !value.StartsWith("//") ||
                Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https")) return value;
            throw new SyncRejectedException("Choose a JPG, JPEG, PNG or WebP image.");
        }
        var comma = value.IndexOf(',');
        if (comma < 0 || comma > 40 || value.Length > ((MaxBytes + 2) / 3) * 4 + 40)
            throw new SyncRejectedException("Each image must be 10 MB or smaller.");
        var mime = value[..comma].ToLowerInvariant();
        if (mime is not ("data:image/jpeg;base64" or "data:image/png;base64" or "data:image/webp;base64"))
            throw new SyncRejectedException("Choose a JPG, JPEG, PNG or WebP image.");
        byte[] bytes;
        try { bytes = Convert.FromBase64String(value[(comma + 1)..]); }
        catch (FormatException) { throw new SyncRejectedException("This image could not be read. Choose another image."); }
        if (bytes.Length == 0 || bytes.Length > MaxBytes) throw new SyncRejectedException("Each image must be 10 MB or smaller.");
        using var data = SKData.CreateCopy(bytes);
        using var codec = SKCodec.Create(data);
        if (codec == null || codec.EncodedFormat is not (SKEncodedImageFormat.Jpeg or SKEncodedImageFormat.Png or SKEncodedImageFormat.Webp))
            throw new SyncRejectedException("The file does not contain a supported image.");
        var actualMime = codec.EncodedFormat switch { SKEncodedImageFormat.Jpeg => "data:image/jpeg;base64", SKEncodedImageFormat.Png => "data:image/png;base64", _ => "data:image/webp;base64" };
        if (mime != actualMime) throw new SyncRejectedException("The image content does not match its file type.");
        var info = codec.Info;
        // Bound decoded memory as well as compressed input size.
        if (info.Width < 1 || info.Height < 1 || (long)info.Width * info.Height > 40_000_000)
            throw new SyncRejectedException("This image has too many pixels. Export an image of 40 megapixels or less.");
        using var bitmap = new SKBitmap(new SKImageInfo(info.Width, info.Height, SKColorType.Rgba8888, SKAlphaType.Premul));
        if (codec.GetPixels(bitmap.Info, bitmap.GetPixels()) != SKCodecResult.Success)
            throw new SyncRejectedException("This image is damaged or incomplete. Choose another image.");
        var swap = (int)codec.EncodedOrigin >= 5;
        var width = swap ? info.Height : info.Width;
        var height = swap ? info.Width : info.Height;
        var ratio = Math.Min(1d, (double)MaxSide / Math.Max(width, height));
        var w = Math.Max(1, (int)Math.Round(width * ratio));
        var h = Math.Max(1, (int)Math.Round(height * ratio));
        using var output = new SKBitmap(new SKImageInfo(w, h, SKColorType.Rgba8888, SKAlphaType.Premul));
        using (var canvas = new SKCanvas(output))
        {
            canvas.Clear(SKColors.Transparent);
            switch (codec.EncodedOrigin)
            {
                case SKEncodedOrigin.TopRight: canvas.Translate(w, 0); canvas.Scale(-1, 1); break;
                case SKEncodedOrigin.BottomRight: canvas.Translate(w, h); canvas.RotateDegrees(180); break;
                case SKEncodedOrigin.BottomLeft: canvas.Translate(0, h); canvas.Scale(1, -1); break;
                case SKEncodedOrigin.LeftTop: canvas.RotateDegrees(90); canvas.Scale(1, -1); break;
                case SKEncodedOrigin.RightTop: canvas.Translate(w, 0); canvas.RotateDegrees(90); break;
                case SKEncodedOrigin.RightBottom: canvas.Translate(w, h); canvas.RotateDegrees(90); canvas.Scale(-1, 1); break;
                case SKEncodedOrigin.LeftBottom: canvas.Translate(0, h); canvas.RotateDegrees(270); break;
            }
            using var image = SKImage.FromBitmap(bitmap);
            canvas.DrawImage(image, new SKRect(0, 0, swap ? h : w, swap ? w : h), new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
        }
        using var result = SKImage.FromBitmap(output);
        using var encoded = result.Encode(SKEncodedImageFormat.Webp, 85);
        if (encoded == null) throw new SyncRejectedException("The image could not be processed. Try another image.");
        return "data:image/webp;base64," + Convert.ToBase64String(encoded.ToArray());
    }
}
