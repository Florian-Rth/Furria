using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class PrintTemplateExpectations
{
    private readonly Expected _expected;
    private readonly int _printTemplateId;

    internal PrintTemplateExpectations(Expected expected, int printTemplateId)
    {
        _expected = expected;
        _printTemplateId = printTemplateId;
    }

    public Expected ToRead(string name, int sortOrder, bool isActive) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var template = await dbContext
                    .PrintTemplates.AsNoTracking()
                    .SingleAsync(row => row.Id == _printTemplateId, ct);
                Assert.Equal(
                    (name, sortOrder, isActive),
                    (template.Name, template.SortOrder, template.IsActive)
                );
            }
        );

    public Expected ToHaveSlots(
        params (
            PrintPlacement Placement,
            PrintElement Element,
            int? MaxChars,
            PlotFont? FontKey,
            int PlotFoilId
        )[] slots
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .PrintTemplateSlots.AsNoTracking()
                    .Where(slot => slot.PrintTemplateId == _printTemplateId)
                    .OrderBy(slot => slot.SortOrder)
                    .ToListAsync(ct);
                Assert.Equal(
                    slots,
                    stored.Select(slot =>
                        (slot.Placement, slot.Element, slot.MaxChars, slot.FontKey, slot.PlotFoilId)
                    )
                );
            }
        );

    public Expected ToHaveParts(
        params (
            PrintPlacement Placement,
            PrintSlotFill Fill,
            string? FixedText,
            int? FixedLogoId,
            double Top,
            double Height
        )[] parts
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .PrintTemplateSlots.AsNoTracking()
                    .Where(slot => slot.PrintTemplateId == _printTemplateId)
                    .OrderBy(slot => slot.SortOrder)
                    .ToListAsync(ct);
                Assert.Equal(
                    parts,
                    stored.Select(slot =>
                        (
                            slot.Placement,
                            slot.Fill,
                            slot.FixedText,
                            slot.FixedLogoId,
                            slot.BoxTop,
                            slot.BoxHeight
                        )
                    )
                );
            }
        );

    public Expected ToBeRetiredAt(DateTimeOffset retiredAt) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var template = await dbContext
                    .PrintTemplates.AsNoTracking()
                    .SingleAsync(row => row.Id == _printTemplateId, ct);
                Assert.Equal(
                    ((DateTimeOffset?)retiredAt, false),
                    (template.RetiredAt, template.IsActive)
                );
            }
        );

    public Expected ToNotExist() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                Assert.False(
                    await dbContext
                        .PrintTemplates.AsNoTracking()
                        .AnyAsync(row => row.Id == _printTemplateId, ct)
                );
                Assert.False(
                    await dbContext
                        .PrintTemplateSlots.AsNoTracking()
                        .AnyAsync(slot => slot.PrintTemplateId == _printTemplateId, ct)
                );
            }
        );
}
