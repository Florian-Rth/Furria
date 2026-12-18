using System.IO.Compression;
using Furria.Application.Clothing;
using Microsoft.Net.Http.Headers;

namespace Furria.Api.Endpoints.Clothing;

internal static class PlotZip
{
    private const string ZipContentType = "application/zip";
    private const string ZipExtension = ".zip";
    private const string SvgExtension = ".svg";

    internal static async Task SendAsync(
        HttpResponse response,
        PlotBundle bundle,
        CancellationToken ct
    )
    {
        using var buffer = new MemoryStream();
        await using (
            var archive = await ZipArchive.CreateAsync(
                buffer,
                ZipArchiveMode.Create,
                leaveOpen: true,
                entryNameEncoding: null,
                ct
            )
        )
        {
            foreach (var entry in bundle.Entries)
                await WriteEntryAsync(archive, entry, ct);
        }

        response.ContentType = ZipContentType;
        response.ContentLength = buffer.Length;
        response.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
        {
            FileNameStar = bundle.FileName + ZipExtension,
        }.ToString();
        buffer.Position = 0;
        await buffer.CopyToAsync(response.Body, ct);
    }

    private static async Task WriteEntryAsync(
        ZipArchive archive,
        PlotBundleEntry entry,
        CancellationToken ct
    )
    {
        var zipEntry = archive.CreateEntry(entry.Name, CompressionOf(entry));
        await using var target = await zipEntry.OpenAsync(ct);
        await target.WriteAsync(entry.Content, ct);
    }

    private static CompressionLevel CompressionOf(PlotBundleEntry entry) =>
        entry.Name.EndsWith(SvgExtension, StringComparison.Ordinal)
            ? CompressionLevel.Optimal
            : CompressionLevel.NoCompression;
}
