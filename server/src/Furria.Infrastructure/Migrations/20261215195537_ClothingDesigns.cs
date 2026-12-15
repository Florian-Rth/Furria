using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingDesigns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_stock_movement_links",
                table: "clothing_stock_movement"
            );

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "retired_at",
                table: "print_template",
                type: "timestamp with time zone",
                nullable: true
            );

            migrationBuilder.AddColumn<int>(
                name: "clothing_design_id",
                table: "clothing_order_line",
                type: "integer",
                nullable: true
            );

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "plot_started_at",
                table: "clothing_order_line",
                type: "timestamp with time zone",
                nullable: true
            );

            migrationBuilder.AddColumn<int>(
                name: "print_price_cents",
                table: "clothing_order_line",
                type: "integer",
                nullable: false,
                defaultValue: 0
            );

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "printed_at",
                table: "clothing_order_line",
                type: "timestamp with time zone",
                nullable: true
            );

            migrationBuilder.CreateTable(
                name: "clothing_design",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    print_template_id = table.Column<int>(type: "integer", nullable: true),
                    template_name = table.Column<string>(
                        type: "character varying(60)",
                        maxLength: 60,
                        nullable: true
                    ),
                    document = table.Column<string>(type: "jsonb", nullable: false),
                    print_price_cents = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false,
                        defaultValueSql: "now()"
                    ),
                    updated_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false,
                        defaultValueSql: "now()"
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_clothing_design", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_design_document_shape",
                        "jsonb_typeof(document) = 'object' AND jsonb_typeof(document -> 'areas') = 'array'"
                    );
                    table.CheckConstraint(
                        "ck_clothing_design_print_price",
                        "print_price_cents >= 0"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_design_print_template_print_template_id",
                        column: x => x.print_template_id,
                        principalTable: "print_template",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_design_foil",
                columns: table => new
                {
                    clothing_design_id = table.Column<int>(type: "integer", nullable: false),
                    plot_foil_id = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "pk_clothing_design_foil",
                        x => new { x.clothing_design_id, x.plot_foil_id }
                    );
                    table.ForeignKey(
                        name: "fk_clothing_design_foil_clothing_design_clothing_design_id",
                        column: x => x.clothing_design_id,
                        principalTable: "clothing_design",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_clothing_design_foil_plot_foil_plot_foil_id",
                        column: x => x.plot_foil_id,
                        principalTable: "plot_foil",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_stock_movement_links",
                table: "clothing_stock_movement",
                sql: "(kind <> 'HandOut' OR clothing_order_line_id IS NOT NULL) AND (clothing_order_line_id IS NULL OR kind IN ('HandOut', 'WriteOff')) AND (clothing_loan_id IS NULL OR kind = 'Return')"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_line_clothing_design_id",
                table: "clothing_order_line",
                column: "clothing_design_id"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_order_line_print",
                table: "clothing_order_line",
                sql: "print_price_cents >= 0 AND (clothing_design_id IS NOT NULL OR (print_price_cents = 0 AND plot_started_at IS NULL AND printed_at IS NULL)) AND (printed_at IS NULL OR plot_started_at IS NOT NULL)"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_design_print_template_id",
                table: "clothing_design",
                column: "print_template_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_design_foil_plot_foil_id",
                table: "clothing_design_foil",
                column: "plot_foil_id"
            );

            migrationBuilder.AddForeignKey(
                name: "fk_clothing_order_line_clothing_design_clothing_design_id",
                table: "clothing_order_line",
                column: "clothing_design_id",
                principalTable: "clothing_design",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );

            migrationBuilder.NotifyChangesOf("clothing_design");
            migrationBuilder.NotifyChangesOf("clothing_design_foil");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_clothing_order_line_clothing_design_clothing_design_id",
                table: "clothing_order_line"
            );

            migrationBuilder.DropTable(name: "clothing_design_foil");

            migrationBuilder.DropTable(name: "clothing_design");

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_stock_movement_links",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropIndex(
                name: "ix_clothing_order_line_clothing_design_id",
                table: "clothing_order_line"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_order_line_print",
                table: "clothing_order_line"
            );

            migrationBuilder.DropColumn(name: "retired_at", table: "print_template");

            migrationBuilder.DropColumn(name: "clothing_design_id", table: "clothing_order_line");

            migrationBuilder.DropColumn(name: "plot_started_at", table: "clothing_order_line");

            migrationBuilder.DropColumn(name: "print_price_cents", table: "clothing_order_line");

            migrationBuilder.DropColumn(name: "printed_at", table: "clothing_order_line");

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_stock_movement_links",
                table: "clothing_stock_movement",
                sql: "(kind = 'HandOut') = (clothing_order_line_id IS NOT NULL) AND (clothing_loan_id IS NULL OR kind = 'Return')"
            );
        }
    }
}
