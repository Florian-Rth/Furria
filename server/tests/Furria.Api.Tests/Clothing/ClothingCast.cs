using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;

namespace Furria.Api.Tests.Clothing;

internal static class ClothingCast
{
    internal const string Warden = "greta";
    internal const string Member = "mira";
    internal const string SecondMember = "jonas";
    internal const string Guard = "garde";
    internal const string Council = "elferrat";
    internal const string Hoodie = "hoodie";
    internal const string HoodieBlackM = "hoodie-black-m";
    internal const string HoodieBlackXxl = "hoodie-black-xxl";
    internal const string HoodieRedM = "hoodie-red-m";
    internal const string Uniform = "uniform";
    internal const string Uniform38 = "uniform-38";

    private static readonly DateOnly MemberSince2018 = new(2018, 4, 1);

    internal static SeedContextBuilder WardenAndMember(SeedContextBuilder builder) =>
        builder
            .Identity(identity =>
                identity
                    .AddPerson(Warden, "Greta", "Gruber")
                    .AddAccount(Warden)
                    .AddPerson(Member, "Mira", "Maier")
                    .AddAccount(Member)
                    .AddMembership("mira-first", Member, MemberSince2018)
            )
            .Groups(groups =>
                groups
                    .AddGroup(Guard, "Garde")
                    .AddGroup(Council, "Elferrat")
                    .AddGroupMembership("mira-garde", Guard, Member, MemberSince2018)
            )
            .Roles(roles =>
                roles.AddRoleWithHolder(
                    "kleiderwart",
                    "greta-kleiderwart",
                    "Kleiderwart",
                    Warden,
                    FurriaPermissions.ClothingManage
                )
            );

    internal static SeedContextBuilder WithSecondMember(SeedContextBuilder builder) =>
        builder.Identity(identity =>
            identity
                .AddPerson(SecondMember, "Jonas", "Jung")
                .AddAccount(SecondMember)
                .AddMembership("jonas-first", SecondMember, MemberSince2018)
        );

    internal static ClothingSeedBuilder HoodieInBlackAndRed(ClothingSeedBuilder clothing) =>
        clothing
            .AddClothingArticle(Hoodie, "Vereinshoodie")
            .AddClothingVariant(HoodieBlackM, Hoodie, "Schwarz", "M")
            .AddClothingVariant(HoodieBlackXxl, Hoodie, "Schwarz", "XXL", surchargeCents: 3_00)
            .AddClothingVariant(HoodieRedM, Hoodie, "Rot", "M", colourHex: "#C8102E");

    internal static ClothingSeedBuilder GuardUniform(ClothingSeedBuilder clothing) =>
        clothing
            .AddClothingArticle(
                Uniform,
                "Gardeuniform",
                kind: ClothingArticleKind.Loan,
                category: ClothingCategory.Uniform,
                groupAliases: [Guard]
            )
            .AddClothingVariant(Uniform38, Uniform, "Rot", "38", colourHex: "#C8102E");
}
