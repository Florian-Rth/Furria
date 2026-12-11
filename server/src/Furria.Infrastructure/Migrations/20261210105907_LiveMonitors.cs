using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class LiveMonitors : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "live_monitor",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    code = table.Column<string>(
                        type: "character varying(6)",
                        maxLength: 6,
                        nullable: true
                    ),
                    key_hash = table.Column<string>(
                        type: "character varying(43)",
                        maxLength: 43,
                        nullable: false
                    ),
                    code_expires_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    live_evening_id = table.Column<int>(type: "integer", nullable: true),
                    paired_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_live_monitor", x => x.id);
                    table.CheckConstraint(
                        "ck_live_monitor_code_expires_at",
                        "(code IS NULL) = (code_expires_at IS NULL)"
                    );
                    table.CheckConstraint(
                        "ck_live_monitor_code_length",
                        "code IS NULL OR char_length(code) = 6"
                    );
                    table.CheckConstraint(
                        "ck_live_monitor_code_or_evening",
                        "(code IS NULL) = (live_evening_id IS NOT NULL)"
                    );
                    table.CheckConstraint(
                        "ck_live_monitor_key_hash_length",
                        "char_length(key_hash) = 43"
                    );
                    table.CheckConstraint(
                        "ck_live_monitor_paired_at",
                        "(paired_at IS NULL) = (live_evening_id IS NULL)"
                    );
                    table.ForeignKey(
                        name: "fk_live_monitor_live_evening_live_evening_id",
                        column: x => x.live_evening_id,
                        principalTable: "live_evening",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_monitor_code",
                table: "live_monitor",
                column: "code",
                unique: true,
                filter: "code IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_monitor_code_expires_at",
                table: "live_monitor",
                column: "code_expires_at",
                filter: "code_expires_at IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_monitor_key_hash",
                table: "live_monitor",
                column: "key_hash",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_monitor_live_evening_id",
                table: "live_monitor",
                column: "live_evening_id"
            );

            migrationBuilder.NotifyChangesOf("live_monitor");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "live_monitor");
        }
    }
}
