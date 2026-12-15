using System.Buffers.Text;
using System.Diagnostics.Contracts;
using System.Text.Json;

namespace Furria.Application.Clothing;

public sealed record ClothingLoanCursor(
    string HolderLastName,
    string HolderFirstName,
    DateOnly SinceOn,
    int ClothingLoanId
)
{
    [Pure]
    public string ToToken() => Base64Url.EncodeToString(JsonSerializer.SerializeToUtf8Bytes(this));

    [Pure]
    public static ClothingLoanCursor? FromToken(string token)
    {
        if (!Base64Url.IsValid(token))
            return null;

        try
        {
            var cursor = JsonSerializer.Deserialize<ClothingLoanCursor>(
                Base64Url.DecodeFromChars(token)
            );
            return cursor is { HolderLastName: not null, HolderFirstName: not null }
                ? cursor
                : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }
}
