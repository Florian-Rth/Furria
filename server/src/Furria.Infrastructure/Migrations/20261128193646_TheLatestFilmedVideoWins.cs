using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class TheLatestFilmedVideoWins : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DELETE FROM act_video clip
                USING act_video kept
                WHERE kept.media_item_id = clip.media_item_id
                    AND (kept.start_seconds IS NULL, kept.id) < (clip.start_seconds IS NULL, clip.id);
                """
            );

            migrationBuilder.DropForeignKey(
                name: "fk_act_part_act_video_main_video_id",
                table: "act_part"
            );

            migrationBuilder.DropIndex(name: "ix_act_video_media_item_id", table: "act_video");

            migrationBuilder.DropCheckConstraint(name: "ck_act_video_clip", table: "act_video");

            migrationBuilder.DropIndex(name: "ix_act_part_main_video_id", table: "act_part");

            migrationBuilder.DropColumn(name: "clip_end_seconds", table: "act_video");

            migrationBuilder.DropColumn(name: "clip_start_seconds", table: "act_video");

            migrationBuilder.DropColumn(name: "main_video_id", table: "act_part");

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "preferred_at",
                table: "act_video",
                type: "timestamp with time zone",
                nullable: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_video_media_item_id",
                table: "act_video",
                column: "media_item_id",
                unique: true
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(name: "ix_act_video_media_item_id", table: "act_video");

            migrationBuilder.DropColumn(name: "preferred_at", table: "act_video");

            migrationBuilder.AddColumn<double>(
                name: "clip_end_seconds",
                table: "act_video",
                type: "double precision",
                nullable: true
            );

            migrationBuilder.AddColumn<double>(
                name: "clip_start_seconds",
                table: "act_video",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0
            );

            migrationBuilder.AddColumn<int>(
                name: "main_video_id",
                table: "act_part",
                type: "integer",
                nullable: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_video_media_item_id",
                table: "act_video",
                column: "media_item_id"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_act_video_clip",
                table: "act_video",
                sql: "clip_start_seconds >= 0 AND (clip_end_seconds IS NULL OR clip_end_seconds > clip_start_seconds)"
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_part_main_video_id",
                table: "act_part",
                column: "main_video_id"
            );

            migrationBuilder.AddForeignKey(
                name: "fk_act_part_act_video_main_video_id",
                table: "act_part",
                column: "main_video_id",
                principalTable: "act_video",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull
            );
        }
    }
}
