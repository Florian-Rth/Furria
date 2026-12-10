using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class LivePushes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "live_call",
                columns: table => new
                {
                    live_evening_id = table.Column<int>(type: "integer", nullable: false),
                    act_id = table.Column<int>(type: "integer", nullable: false),
                    called_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_live_call", x => new { x.live_evening_id, x.act_id });
                    table.ForeignKey(
                        name: "fk_live_call_act_act_id",
                        column: x => x.act_id,
                        principalTable: "act",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_live_call_live_evening_live_evening_id",
                        column: x => x.live_evening_id,
                        principalTable: "live_evening",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "outbox_live_push",
                columns: table => new
                {
                    id = table
                        .Column<long>(type: "bigint", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    live_evening_id = table.Column<int>(type: "integer", nullable: false),
                    kind = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    act_id = table.Column<int>(type: "integer", nullable: false),
                    number_before = table.Column<int>(type: "integer", nullable: true),
                    due_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_outbox_live_push", x => x.id);
                    table.CheckConstraint(
                        "ck_outbox_live_push_kind",
                        "kind IN ('Call', 'OrderChanged')"
                    );
                    table.CheckConstraint(
                        "ck_outbox_live_push_number_before",
                        "(number_before IS NULL OR number_before >= 1) AND (kind = 'OrderChanged' OR number_before IS NULL)"
                    );
                    table.ForeignKey(
                        name: "fk_outbox_live_push_act_act_id",
                        column: x => x.act_id,
                        principalTable: "act",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_outbox_live_push_live_evening_live_evening_id",
                        column: x => x.live_evening_id,
                        principalTable: "live_evening",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_call_act_id",
                table: "live_call",
                column: "act_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_outbox_live_push_act_id",
                table: "outbox_live_push",
                column: "act_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_outbox_live_push_due_at",
                table: "outbox_live_push",
                column: "due_at"
            );

            migrationBuilder.CreateIndex(
                name: "ix_outbox_live_push_live_evening_id_kind_act_id",
                table: "outbox_live_push",
                columns: new[] { "live_evening_id", "kind", "act_id" },
                unique: true
            );

            migrationBuilder.NotifyChangesOf("live_call");
            migrationBuilder.NotifyChangesOf("outbox_live_push");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "live_call");

            migrationBuilder.DropTable(name: "outbox_live_push");
        }
    }
}
