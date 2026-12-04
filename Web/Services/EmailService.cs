using System.Net;
using System.Net.Mail;
using System.Text;

namespace EventBox.Web.Services;

/// <summary>SMTP settings. Never put the password in a file: use User Secrets or environment variables.
///   dotnet user-secrets set "Email:Host" "smtp.gmail.com"
///   dotnet user-secrets set "Email:Port" "587"
///   dotnet user-secrets set "Email:User" "you@gmail.com"
///   dotnet user-secrets set "Email:Password" "app-password"
///   dotnet user-secrets set "Email:From" "Élora <you@gmail.com>"</summary>
public sealed class EmailOptions
{
    public string? Host { get; set; }
    public int Port { get; set; } = 587;
    public string? User { get; set; }
    public string? Password { get; set; }
    public string? From { get; set; }
    public bool EnableSsl { get; set; } = true;
    /// <summary>Public address of the site, used in links inside emails (e.g. https://elora.jo). Falls back to the request host.</summary>
    public string? SiteUrl { get; set; }
    public bool Configured => !string.IsNullOrWhiteSpace(Host) && !string.IsNullOrWhiteSpace(From);
}

/// <summary>Sends transactional email. Without SMTP settings, messages are written to App_Data/outbox as .eml
/// files (development only) and the log says clearly that nothing was sent.</summary>
public sealed class EmailService(Microsoft.Extensions.Options.IOptions<EmailOptions> options, IWebHostEnvironment env, ILogger<EmailService> log)
{
    readonly EmailOptions o = options.Value;
    public bool Configured => o.Configured;
    public string? SiteUrl => string.IsNullOrWhiteSpace(o.SiteUrl) ? null : o.SiteUrl!.TrimEnd('/');

    public async Task<bool> SendAsync(string to, string subject, string html, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(to)) return false;
        using var msg = new MailMessage
        {
            From = MailAddressFrom(o.From ?? "Elora <no-reply@localhost>"),
            Subject = subject, Body = Wrap(subject, html), IsBodyHtml = true,
            BodyEncoding = Encoding.UTF8, SubjectEncoding = Encoding.UTF8
        };
        msg.To.Add(to);
        try
        {
            if (o.Configured)
            {
                using var smtp = new SmtpClient(o.Host, o.Port) { EnableSsl = o.EnableSsl, DeliveryMethod = SmtpDeliveryMethod.Network };
                if (!string.IsNullOrWhiteSpace(o.User)) smtp.Credentials = new NetworkCredential(o.User, o.Password);
                await smtp.SendMailAsync(msg, ct);
                log.LogInformation("Email \"{Subject}\" sent to {To}", subject, to);
                return true;
            }
            var dir = Path.Combine(env.ContentRootPath, "App_Data", "outbox");
            Directory.CreateDirectory(dir);
            using var smtpFile = new SmtpClient { DeliveryMethod = SmtpDeliveryMethod.SpecifiedPickupDirectory, PickupDirectoryLocation = dir };
            await smtpFile.SendMailAsync(msg, ct);
            log.LogWarning("Email is not configured: \"{Subject}\" for {To} was NOT sent; saved to {Dir}", subject, to, dir);
            return false;
        }
        catch (Exception ex)
        {
            log.LogError(ex, "Email \"{Subject}\" to {To} failed", subject, to);
            return false;
        }
    }

    static MailAddress MailAddressFrom(string value)
    {
        try { return new MailAddress(value); } catch { return new MailAddress("no-reply@localhost", "Elora"); }
    }

    public static string Esc(string? s) => WebUtility.HtmlEncode(s ?? "");

    /// <summary>Simple branded layout that renders in common mail clients.</summary>
    static string Wrap(string title, string body) => $"""
        <!doctype html><html><body style="margin:0;background:#F5EDE3;font-family:Arial,Helvetica,sans-serif;color:#500B13">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px"><tr><td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFCF9;border:1px solid #E5D7CE;border-radius:16px">
        <tr><td style="padding:26px 30px 8px;font-family:Georgia,serif;font-size:30px;color:#701D2D">&Eacute;lora</td></tr>
        <tr><td style="padding:4px 30px 0;font-size:20px;font-weight:bold">{Esc(title)}</td></tr>
        <tr><td style="padding:14px 30px 28px;font-size:15px;line-height:1.6;color:#4A3A38">{body}</td></tr>
        </table>
        <p style="font-size:12px;color:#8A7C76;margin:16px 0 0">&copy; {DateTime.UtcNow.Year} &Eacute;lora</p>
        </td></tr></table></body></html>
        """;

    public static string Button(string url, string label) =>
        $"""<p style="margin:22px 0"><a href="{Esc(url)}" style="background:#701D2D;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">{Esc(label)}</a></p>""";
}
