using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemovedVideosComeBackAndUnsurePlacesAskForACheck : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "needs_check",
                table: "act_video",
                type: "boolean",
                nullable: false,
                defaultValue: false
            );

            migrationBuilder.CreateTable(
                name: "act_video_removal",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    act_id = table.Column<int>(type: "integer", nullable: false),
                    media_item_id = table.Column<int>(type: "integer", nullable: false),
                    video_id = table.Column<int>(type: "integer", nullable: false),
                    name = table.Column<string>(
                        type: "character varying(80)",
                        maxLength: 80,
                        nullable: true
                    ),
                    start_source_media_item_id = table.Column<int>(type: "integer", nullable: true),
                    start_seconds = table.Column<double>(type: "double precision", nullable: true),
                    start_video_seconds = table.Column<double>(
                        type: "double precision",
                        nullable: false
                    ),
                    preferred_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
                    needs_check = table.Column<bool>(type: "boolean", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_act_video_removal", x => x.id);
                    table.CheckConstraint(
                        "ck_act_video_removal_start",
                        "(start_source_media_item_id IS NULL) = (start_seconds IS NULL) AND start_video_seconds >= 0"
                    );
                    table.ForeignKey(
                        name: "fk_act_video_removal_act_act_id",
                        column: x => x.act_id,
                        principalTable: "act",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_act_video_removal_media_item_media_item_id",
                        column: x => x.media_item_id,
                        principalTable: "media_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_video_removal_act_id",
                table: "act_video_removal",
                column: "act_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_video_removal_media_item_id",
                table: "act_video_removal",
                column: "media_item_id",
                unique: true
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "act_video_removal");

            migrationBuilder.DropColumn(name: "needs_check", table: "act_video");
        }
    }
}
