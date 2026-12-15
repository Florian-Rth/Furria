using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingHandOutAndLoans : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_clothing_stock_movement_clothing_order_line_id",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropIndex(
                name: "ix_clothing_order_placed_by_person_id",
                table: "clothing_order"
            );

            migrationBuilder.AddColumn<int>(
                name: "clothing_loan_id",
                table: "clothing_stock_movement",
                type: "integer",
                nullable: true
            );

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "handed_out_at",
                table: "clothing_order_line",
                type: "timestamp with time zone",
                nullable: true
            );

            migrationBuilder.AddColumn<int>(
                name: "handed_out_by_person_id",
                table: "clothing_order_line",
                type: "integer",
                nullable: true
            );

            migrationBuilder.AddColumn<Guid>(
                name: "request_key",
                table: "clothing_order",
                type: "uuid",
                nullable: true
            );

            migrationBuilder.AddColumn<int>(
                name: "variants_version",
                table: "clothing_article",
                type: "integer",
                nullable: false,
                defaultValue: 0
            );

            migrationBuilder.CreateTable(
                name: "clothing_loan",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    person_id = table.Column<int>(type: "integer", nullable: true),
                    clothing_variant_id = table.Column<int>(type: "integer", nullable: false),
                    clothing_order_line_id = table.Column<int>(type: "integer", nullable: true),
                    since_on = table.Column<DateOnly>(type: "date", nullable: false),
                    ended_on = table.Column<DateOnly>(type: "date", nullable: true),
                    ending = table.Column<string>(
                        type: "character varying(16)",
                        maxLength: 16,
                        nullable: true
                    ),
                    recorded_by_person_id = table.Column<int>(type: "integer", nullable: true),
                    request_key = table.Column<Guid>(type: "uuid", nullable: true),
                    ended_by_person_id = table.Column<int>(type: "integer", nullable: true),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_clothing_loan", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_loan_ended",
                        "(ended_on IS NULL) = (ending IS NULL) AND (ended_on IS NULL OR ended_on >= since_on) AND (ended_on IS NOT NULL OR ended_by_person_id IS NULL)"
                    );
                    table.CheckConstraint(
                        "ck_clothing_loan_ending",
                        "ending IS NULL OR ending IN ('Returned', 'Retired')"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_loan_clothing_order_line_clothing_order_line_id",
                        column: x => x.clothing_order_line_id,
                        principalTable: "clothing_order_line",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_loan_clothing_variant_clothing_variant_id",
                        column: x => x.clothing_variant_id,
                        principalTable: "clothing_variant",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_loan_person_ended_by_person_id",
                        column: x => x.ended_by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_clothing_loan_person_person_id",
                        column: x => x.person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_clothing_loan_person_recorded_by_person_id",
                        column: x => x.recorded_by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_payment",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    clothing_order_id = table.Column<int>(type: "integer", nullable: false),
                    request_key = table.Column<Guid>(type: "uuid", nullable: false),
                    amount_cents = table.Column<int>(type: "integer", nullable: false),
                    booked_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                    booked_by_person_id = table.Column<int>(type: "integer", nullable: true),
                    undone_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    undone_by_person_id = table.Column<int>(type: "integer", nullable: true),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_clothing_payment", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_payment_amount",
                        "amount_cents > 0 AND amount_cents <= 5500000"
                    );
                    table.CheckConstraint(
                        "ck_clothing_payment_undone",
                        "(undone_at IS NULL AND undone_by_person_id IS NULL) OR (undone_at IS NOT NULL AND undone_at >= booked_at)"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_payment_clothing_order_clothing_order_id",
                        column: x => x.clothing_order_id,
                        principalTable: "clothing_order",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_clothing_payment_person_booked_by_person_id",
                        column: x => x.booked_by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_clothing_payment_person_undone_by_person_id",
                        column: x => x.undone_by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_stock_movement_clothing_loan_id",
                table: "clothing_stock_movement",
                column: "clothing_loan_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_stock_movement_clothing_order_line_id",
                table: "clothing_stock_movement",
                column: "clothing_order_line_id",
                unique: true
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_stock_movement_links",
                table: "clothing_stock_movement",
                sql: "(kind = 'HandOut') = (clothing_order_line_id IS NOT NULL) AND (clothing_loan_id IS NULL OR kind = 'Return')"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_line_handed_out_by_person_id",
                table: "clothing_order_line",
                column: "handed_out_by_person_id"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_clothing_order_line_handed_out",
                table: "clothing_order_line",
                sql: "(state = 'HandedOut') = (handed_out_at IS NOT NULL) AND (state <> 'HandedOut' OR NOT holds_unit)"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_placed_by_person_id_request_key",
                table: "clothing_order",
                columns: new[] { "placed_by_person_id", "request_key" },
                unique: true,
                filter: "request_key IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_loan_clothing_order_line_id",
                table: "clothing_loan",
                column: "clothing_order_line_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_loan_clothing_variant_id",
                table: "clothing_loan",
                column: "clothing_variant_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_loan_ended_by_person_id",
                table: "clothing_loan",
                column: "ended_by_person_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_loan_person_id",
                table: "clothing_loan",
                column: "person_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_loan_recorded_by_person_id_request_key",
                table: "clothing_loan",
                columns: new[] { "recorded_by_person_id", "request_key" },
                unique: true,
                filter: "request_key IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_payment_booked_by_person_id",
                table: "clothing_payment",
                column: "booked_by_person_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_payment_clothing_order_id_request_key",
                table: "clothing_payment",
                columns: new[] { "clothing_order_id", "request_key" },
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_payment_undone_by_person_id",
                table: "clothing_payment",
                column: "undone_by_person_id"
            );

            migrationBuilder.AddForeignKey(
                name: "fk_clothing_order_line_person_handed_out_by_person_id",
                table: "clothing_order_line",
                column: "handed_out_by_person_id",
                principalTable: "person",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull
            );

            migrationBuilder.AddForeignKey(
                name: "fk_clothing_stock_movement_clothing_loan_clothing_loan_id",
                table: "clothing_stock_movement",
                column: "clothing_loan_id",
                principalTable: "clothing_loan",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );

            migrationBuilder.NotifyChangesOf("clothing_payment");
            migrationBuilder.NotifyChangesOf("clothing_loan");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_clothing_order_line_person_handed_out_by_person_id",
                table: "clothing_order_line"
            );

            migrationBuilder.DropForeignKey(
                name: "fk_clothing_stock_movement_clothing_loan_clothing_loan_id",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropTable(name: "clothing_loan");

            migrationBuilder.DropTable(name: "clothing_payment");

            migrationBuilder.DropIndex(
                name: "ix_clothing_stock_movement_clothing_loan_id",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropIndex(
                name: "ix_clothing_stock_movement_clothing_order_line_id",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_stock_movement_links",
                table: "clothing_stock_movement"
            );

            migrationBuilder.DropIndex(
                name: "ix_clothing_order_line_handed_out_by_person_id",
                table: "clothing_order_line"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_clothing_order_line_handed_out",
                table: "clothing_order_line"
            );

            migrationBuilder.DropIndex(
                name: "ix_clothing_order_placed_by_person_id_request_key",
                table: "clothing_order"
            );

            migrationBuilder.DropColumn(name: "clothing_loan_id", table: "clothing_stock_movement");

            migrationBuilder.DropColumn(name: "handed_out_at", table: "clothing_order_line");

            migrationBuilder.DropColumn(
                name: "handed_out_by_person_id",
                table: "clothing_order_line"
            );

            migrationBuilder.DropColumn(name: "request_key", table: "clothing_order");

            migrationBuilder.DropColumn(name: "variants_version", table: "clothing_article");

            migrationBuilder.CreateIndex(
                name: "ix_clothing_stock_movement_clothing_order_line_id",
                table: "clothing_stock_movement",
                column: "clothing_order_line_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_order_placed_by_person_id",
                table: "clothing_order",
                column: "placed_by_person_id"
            );
        }
    }
}
