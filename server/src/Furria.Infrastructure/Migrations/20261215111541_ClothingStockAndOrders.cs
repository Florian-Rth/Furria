using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingStockAndOrders : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "clothing_order",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    person_id = table.Column<int>(type: "integer", nullable: true),
                    placed_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                    placed_by_person_id = table.Column<int>(type: "integer", nullable: true),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_clothing_order", x => x.id);
                    table.ForeignKey(
                        name: "fk_clothing_order_person_person_id",
                        column: x => x.person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_clothing_order_person_placed_by_person_id",
                        column: x => x.placed_by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_order_line",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    clothing_order_id = table.Column<int>(type: "integer", nullable: false),
                    clothing_variant_id = table.Column<int>(type: "integer", nullable: false),
                    unit_price_cents = table.Column<int>(type: "integer", nullable: false),
                    supply = table.Column<string>(
                        type: "character varying(16)",
                        maxLength: 16,
                        nullable: false
                    ),
                    holds_unit = table.Column<bool>(type: "boolean", nullable: false),
                    state = table.Column<string>(
                        type: "character varying(16)",
                        maxLength: 16,
                        nullable: false
                    ),
                    ready_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    cancelled_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    cancelled_by_person_id = table.Column<int>(type: "integer", nullable: true),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_clothing_order_line", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_order_line_cancelled",
                        "(state = 'Cancelled') = (cancelled_at IS NOT NULL) AND (state <> 'Cancelled' OR NOT holds_unit)"
                    );
                    table.CheckConstraint(
                        "ck_clothing_order_line_state",
                        "state IN ('Open', 'HandedOut', 'Cancelled')"
                    );
                    table.CheckConstraint(
                        "ck_clothing_order_line_supply",
                        "supply IN ('Stock', 'Waiting')"
                    );
                    table.CheckConstraint(
                        "ck_clothing_order_line_unit_price",
                        "unit_price_cents >= 0"
                    );
                    table.CheckConstraint(
                        "ck_clothing_order_line_waiting_holds_nothing",
                        "supply <> 'Waiting' OR NOT holds_unit"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_order_line_clothing_order_clothing_order_id",
                        column: x => x.clothing_order_id,
                        principalTable: "clothing_order",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_order_line_clothing_variant_clothing_variant_id",
                        column: x => x.clothing_variant_id,
                        principalTable: "clothing_variant",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_order_line_person_cancelled_by_person_id",
                        column: x => x.cancelled_by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_stock_movement",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    clothing_variant_id = table.Column<int>(type: "integer", nullable: false),
                    kind = table.Column<string>(
                        type: "character varying(16)",
                        maxLength: 16,
                        nullable: false
                    ),
                    quantity = table.Column<int>(type: "integer", nullable: false),
                    clothing_order_line_id = table.Column<int>(type: "integer", nullable: true),
                    by_person_id = table.Column<int>(type: "integer", nullable: true),
                    at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_clothing_stock_movement", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_stock_movement_quantity",
                        "(kind IN ('Receipt', 'Return') AND quantity > 0) OR (kind IN ('HandOut', 'WriteOff') AND quantity < 0) OR (kind = 'Correction' AND quantity <> 0)"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_stock_movement_clothing_order_line_clothing_order_line_id",
                        column: x => x.clothing_order_line_id,
                        principalTable: "clothing_order_line",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_stock_movement_clothing_variant_clothing_variant_id",
                        column: x => x.clothing_variant_id,
                        principalTable: "clothing_variant",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_stock_movement_person_by_person_id",
                        column: x => x.by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                }
            );

            migrationBuilder.Sql(
                "UPDATE clothing_article SET is_personalisable = false WHERE kind = 'Loan' AND is_personalisable"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_article_loan_not_personalisable",
                table: "clothing_article",
                sql: "kind <> 'Loan' OR NOT is_personalisable"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_person_id_placed_at",
                table: "clothing_order",
                columns: new[] { "person_id", "placed_at" }
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_placed_by_person_id",
                table: "clothing_order",
                column: "placed_by_person_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_line_cancelled_by_person_id",
                table: "clothing_order_line",
                column: "cancelled_by_person_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_line_clothing_order_id",
                table: "clothing_order_line",
                column: "clothing_order_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_line_clothing_variant_id",
                table: "clothing_order_line",
                column: "clothing_variant_id"
            );

            migrationBuilder
                .CreateIndex(
                    name: "ix_clothing_order_line_clothing_variant_id_open",
                    table: "clothing_order_line",
                    columns: new[] { "clothing_variant_id", "id" },
                    filter: "state = 'Open'"
                )
                .Annotation("Npgsql:IndexInclude", new[] { "holds_unit" });

            migrationBuilder.CreateIndex(
                name: "ix_clothing_stock_movement_by_person_id",
                table: "clothing_stock_movement",
                column: "by_person_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_stock_movement_clothing_order_line_id",
                table: "clothing_stock_movement",
                column: "clothing_order_line_id"
            );

            migrationBuilder
                .CreateIndex(
                    name: "ix_clothing_stock_movement_clothing_variant_id_kind",
                    table: "clothing_stock_movement",
                    columns: new[] { "clothing_variant_id", "kind" }
                )
                .Annotation("Npgsql:IndexInclude", new[] { "quantity" });

            migrationBuilder.NotifyChangesOf("clothing_stock_movement");
            migrationBuilder.NotifyChangesOf("clothing_order");
            migrationBuilder.NotifyChangesOf("clothing_order_line");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "clothing_stock_movement");

            migrationBuilder.DropTable(name: "clothing_order_line");

            migrationBuilder.DropTable(name: "clothing_order");

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_article_loan_not_personalisable",
                table: "clothing_article"
            );
        }
    }
}
