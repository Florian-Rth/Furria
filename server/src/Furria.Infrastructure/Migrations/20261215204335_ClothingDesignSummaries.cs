using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingDesignSummaries : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "summary",
                table: "clothing_design",
                type: "jsonb",
                nullable: false,
                defaultValueSql: "'{\"areas\":[]}'::jsonb"
            );

            migrationBuilder.Sql(
                """
                UPDATE clothing_design
                SET summary = jsonb_build_object(
                    'areas',
                    COALESCE(
                        (
                            SELECT jsonb_agg(
                                jsonb_build_object(
                                    'printAreaId', area -> 'printAreaId',
                                    'name', area -> 'name',
                                    'side', area -> 'side',
                                    'placement', area -> 'placement',
                                    'designHeightMm', area -> 'designHeightMm',
                                    'priceCents', area -> 'priceCents',
                                    'layers', COALESCE(
                                        (
                                            SELECT jsonb_agg(
                                                jsonb_strip_nulls(
                                                    jsonb_build_object(
                                                        'kind', layer -> 'kind',
                                                        'text', layer -> 'text',
                                                        'fontKey', layer -> 'fontKey',
                                                        'foil', layer -> 'foil',
                                                        'logo', layer -> 'logo'
                                                    )
                                                )
                                                ORDER BY layer_index
                                            )
                                            FROM jsonb_array_elements(area -> 'layers')
                                                WITH ORDINALITY AS layers(layer, layer_index)
                                        ),
                                        '[]'::jsonb
                                    )
                                )
                                ORDER BY area_index
                            )
                            FROM jsonb_array_elements(document -> 'areas')
                                WITH ORDINALITY AS areas(area, area_index)
                        ),
                        '[]'::jsonb
                    )
                )
                """
            );

            migrationBuilder.Sql("ALTER TABLE clothing_design ALTER COLUMN summary DROP DEFAULT");

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_design_summary_shape",
                table: "clothing_design",
                sql: "jsonb_typeof(summary) = 'object' AND jsonb_typeof(summary -> 'areas') = 'array'"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_design_summary_shape",
                table: "clothing_design"
            );

            migrationBuilder.DropColumn(name: "summary", table: "clothing_design");
        }
    }
}
