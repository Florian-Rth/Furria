using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class LiveEvenings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "live_evening",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    calendar_entry_id = table.Column<int>(type: "integer", nullable: false),
                    is_trial = table.Column<bool>(type: "boolean", nullable: false),
                    started_by_account_id = table.Column<int>(type: "integer", nullable: true),
                    stage_act_id = table.Column<int>(type: "integer", nullable: true),
                    phase = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    version = table.Column<int>(type: "integer", nullable: false),
                    started_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false
                    ),
                    ended_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_live_evening", x => x.id);
                    table.CheckConstraint(
                        "ck_live_evening_ended_matches_phase",
                        "(ended_at IS NULL) = (phase IN ('BeforeFirst', 'OnStage'))"
                    );
                    table.CheckConstraint(
                        "ck_live_evening_stage_act_matches_phase",
                        "(phase = 'OnStage' AND stage_act_id IS NOT NULL) OR (phase = 'BeforeFirst' AND stage_act_id IS NULL) OR phase IN ('Finished', 'EndedEarly')"
                    );
                    table.ForeignKey(
                        name: "fk_live_evening_account_started_by_account_id",
                        column: x => x.started_by_account_id,
                        principalTable: "account",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_live_evening_act_stage_act_id",
                        column: x => x.stage_act_id,
                        principalTable: "act",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_live_evening_calendar_entry_calendar_entry_id",
                        column: x => x.calendar_entry_id,
                        principalTable: "calendar_entry",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "live_evening_line",
                columns: table => new
                {
                    live_evening_id = table.Column<int>(type: "integer", nullable: false),
                    act_id = table.Column<int>(type: "integer", nullable: false),
                    position = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "pk_live_evening_line",
                        x => new { x.live_evening_id, x.act_id }
                    );
                    table.CheckConstraint("ck_live_evening_line_position", "position >= 0");
                    table.ForeignKey(
                        name: "fk_live_evening_line_act_act_id",
                        column: x => x.act_id,
                        principalTable: "act",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_live_evening_line_live_evening_live_evening_id",
                        column: x => x.live_evening_id,
                        principalTable: "live_evening",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_evening_calendar_entry_id",
                table: "live_evening",
                column: "calendar_entry_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_evening_one_real_evening_live",
                table: "live_evening",
                column: "is_trial",
                unique: true,
                filter: "NOT is_trial AND ended_at IS NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_evening_stage_act_id",
                table: "live_evening",
                column: "stage_act_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_evening_started_by_account_id",
                table: "live_evening",
                column: "started_by_account_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_evening_line_act_id",
                table: "live_evening_line",
                column: "act_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_live_evening_line_live_evening_id_position",
                table: "live_evening_line",
                columns: new[] { "live_evening_id", "position" },
                unique: true
            );

            migrationBuilder.NotifyChangesOf("live_evening");
            migrationBuilder.NotifyChangesOf("live_evening_line");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "live_evening_line");

            migrationBuilder.DropTable(name: "live_evening");
        }
    }
}
