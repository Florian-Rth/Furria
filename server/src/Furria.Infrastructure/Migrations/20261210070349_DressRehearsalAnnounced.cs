using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class DressRehearsalAnnounced : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_announced",
                table: "event",
                type: "boolean",
                nullable: false,
                defaultValue: false
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_event_only_dress_rehearsals_announced",
                table: "event",
                sql: "NOT is_announced OR is_dress_rehearsal"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_event_only_dress_rehearsals_announced",
                table: "event"
            );

            migrationBuilder.DropColumn(name: "is_announced", table: "event");
        }
    }
}
