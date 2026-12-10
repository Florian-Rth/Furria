using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class DressRehearsalMark : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_dress_rehearsal",
                table: "event",
                type: "boolean",
                nullable: false,
                defaultValue: false
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_event_dress_rehearsal_stays_private",
                table: "event",
                sql: "NOT is_dress_rehearsal OR (published_at IS NULL AND doors_open_at IS NULL AND teaser = '' AND age_hint IS NULL AND price_cents IS NULL AND presale_starts_at IS NULL AND picture_id IS NULL)"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_event_dress_rehearsal_stays_private",
                table: "event"
            );

            migrationBuilder.DropColumn(name: "is_dress_rehearsal", table: "event");
        }
    }
}
