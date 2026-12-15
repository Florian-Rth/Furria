namespace Furria.Application.Clothing;

public sealed record PrintTemplateUpdateCommand
{
    public required int PrintTemplateId { get; init; }

    public required PrintTemplateSettings Settings { get; init; }
}
