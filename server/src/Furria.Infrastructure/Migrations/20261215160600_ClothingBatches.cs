using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingBatches : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_order_line_supply",
                table: "clothing_order_line"
            );

            migrationBuilder.AddColumn<int>(
                name: "clothing_batch_id",
                table: "clothing_stock_movement",
                type: "integer",
                nullable: true
            );

            migrationBuilder.AddColumn<int>(
                name: "clothing_batch_id",
                table: "clothing_order_line",
                type: "integer",
                nullable: true
            );

            migrationBuilder.CreateTable(
                name: "clothing_batch",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    title = table.Column<string>(
                        type: "character varying(80)",
                        maxLength: 80,
                        nullable: false
                    ),
                    order_deadline = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                    expected_delivery_text = table.Column<string>(
                        type: "character varying(60)",
                        maxLength: 60,
                        nullable: true
                    ),
                    state = table.Column<string>(
                        type: "character varying(16)",
                        maxLength: 16,
                        nullable: false
                    ),
                    opened_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                    ordered_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    arrived_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    cancelled_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    deadline_pushed_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_clothing_batch", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_batch_stages",
                        "(ordered_at IS NOT NULL) = (state IN ('Ordered', 'Arrived')) AND (arrived_at IS NOT NULL) = (state = 'Arrived') AND (cancelled_at IS NOT NULL) = (state = 'Cancelled')"
                    );
                    table.CheckConstraint(
                        "ck_clothing_batch_state",
                        "state IN ('Open', 'Ordered', 'Arrived', 'Cancelled')"
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_batch_article",
                columns: table => new
                {
                    clothing_batch_id = table.Column<int>(type: "integer", nullable: false),
                    clothing_article_id = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "pk_clothing_batch_article",
                        x => new { x.clothing_batch_id, x.clothing_article_id }
                    );
                    table.ForeignKey(
                        name: "fk_clothing_batch_article_clothing_article_clothing_article_id",
                        column: x => x.clothing_article_id,
                        principalTable: "clothing_article",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_batch_article_clothing_batch_clothing_batch_id",
                        column: x => x.clothing_batch_id,
                        principalTable: "clothing_batch",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_batch_stock_quantity",
                columns: table => new
                {
                    clothing_batch_id = table.Column<int>(type: "integer", nullable: false),
                    clothing_variant_id = table.Column<int>(type: "integer", nullable: false),
                    quantity = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "pk_clothing_batch_stock_quantity",
                        x => new { x.clothing_batch_id, x.clothing_variant_id }
                    );
                    table.CheckConstraint(
                        "ck_clothing_batch_stock_quantity_quantity",
                        "quantity BETWEEN 1 AND 500"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_batch_stock_quantity_clothing_batch_clothing_batch_id",
                        column: x => x.clothing_batch_id,
                        principalTable: "clothing_batch",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_clothing_batch_stock_quantity_clothing_variant_clothing_variant_id",
                        column: x => x.clothing_variant_id,
                        principalTable: "clothing_variant",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_batch_variant_order",
                columns: table => new
                {
                    clothing_batch_id = table.Column<int>(type: "integer", nullable: false),
                    clothing_variant_id = table.Column<int>(type: "integer", nullable: false),
                    line_count = table.Column<int>(type: "integer", nullable: false),
                    ordered_quantity = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "pk_clothing_batch_variant_order",
                        x => new { x.clothing_batch_id, x.clothing_variant_id }
                    );
                    table.CheckConstraint(
                        "ck_clothing_batch_variant_order_quantities",
                        "line_count >= 0 AND ordered_quantity > 0 AND ordered_quantity >= line_count"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_batch_variant_order_clothing_batch_clothing_batch_id",
                        column: x => x.clothing_batch_id,
                        principalTable: "clothing_batch",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_clothing_batch_variant_order_clothing_variant_clothing_variant_id",
                        column: x => x.clothing_variant_id,
                        principalTable: "clothing_variant",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_stock_movement_clothing_batch_id",
                table: "clothing_stock_movement",
                column: "clothing_batch_id"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_stock_movement_batch",
                table: "clothing_stock_movement",
                sql: "clothing_batch_id IS NULL OR kind = 'Receipt'"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_line_clothing_batch_id",
                table: "clothing_order_line",
                column: "clothing_batch_id"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_order_line_batch",
                table: "clothing_order_line",
                sql: "supply <> 'Batch' OR (clothing_batch_id IS NOT NULL AND NOT holds_unit)"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_order_line_supply",
                table: "clothing_order_line",
                sql: "supply IN ('Stock', 'Waiting', 'Batch')"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_batch_open",
                table: "clothing_batch",
                column: "state",
                unique: true,
                filter: "state = 'Open'"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_batch_article_clothing_article_id",
                table: "clothing_batch_article",
                column: "clothing_article_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_batch_stock_quantity_clothing_variant_id",
                table: "clothing_batch_stock_quantity",
                column: "clothing_variant_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_batch_variant_order_clothing_variant_id",
                table: "clothing_batch_variant_order",
                column: "clothing_variant_id"
            );

            migrationBuilder.AddForeignKey(
                name: "fk_clothing_order_line_clothing_batch_clothing_batch_id",
                table: "clothing_order_line",
                column: "clothing_batch_id",
                principalTable: "clothing_batch",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );

            migrationBuilder.AddForeignKey(
                name: "fk_clothing_stock_movement_clothing_batch_clothing_batch_id",
                table: "clothing_stock_movement",
                column: "clothing_batch_id",
                principalTable: "clothing_batch",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );

            migrationBuilder.NotifyChangesOf("clothing_batch");
            migrationBuilder.NotifyChangesOf("clothing_batch_article");
            migrationBuilder.NotifyChangesOf("clothing_batch_stock_quantity");
            migrationBuilder.NotifyChangesOf("clothing_batch_variant_order");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                "UPDATE clothing_order_line SET supply = 'Waiting' WHERE supply = 'Batch';"
            );

            migrationBuilder.DropForeignKey(
                name: "fk_clothing_order_line_clothing_batch_clothing_batch_id",
                table: "clothing_order_line"
            );

            migrationBuilder.DropForeignKey(
                name: "fk_clothing_stock_movement_clothing_batch_clothing_batch_id",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropTable(name: "clothing_batch_article");

            migrationBuilder.DropTable(name: "clothing_batch_stock_quantity");

            migrationBuilder.DropTable(name: "clothing_batch_variant_order");

            migrationBuilder.DropTable(name: "clothing_batch");

            migrationBuilder.DropIndex(
                name: "ix_clothing_stock_movement_clothing_batch_id",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_stock_movement_batch",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropIndex(
                name: "ix_clothing_order_line_clothing_batch_id",
                table: "clothing_order_line"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_order_line_batch",
                table: "clothing_order_line"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_order_line_supply",
                table: "clothing_order_line"
            );

            migrationBuilder.DropColumn(
                name: "clothing_batch_id",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropColumn(name: "clothing_batch_id", table: "clothing_order_line");

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_order_line_supply",
                table: "clothing_order_line",
                sql: "supply IN ('Stock', 'Waiting')"
            );
        }
    }
}
