using Furria.Application.Authorization;
using Furria.Infrastructure.Authorization;

namespace Furria.Infrastructure.Clothing;

public sealed class PrintLogoKeepers
{
    private readonly PermissionAuthorizer _authorizer;

    public PrintLogoKeepers(PermissionAuthorizer authorizer)
    {
        _authorizer = authorizer;
    }

    public Task<bool> MayKeepEveryGroupLogoAsync(int accountId, CancellationToken ct) =>
        _authorizer.IsGrantedAsync(accountId, FurriaPermissions.ClothingManage, ct);

    public async Task<bool> MayKeepGroupLogosAsync(
        int accountId,
        int groupId,
        CancellationToken ct
    ) =>
        await MayKeepEveryGroupLogoAsync(accountId, ct)
        || await _authorizer.IsGroupAdminAsync(accountId, groupId, ct);
}
