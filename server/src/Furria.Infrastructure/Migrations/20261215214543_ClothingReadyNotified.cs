using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingReadyNotified : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "ready_notified_at",
                table: "clothing_order_line",
                type: "timestamp with time zone",
                nullable: true
            );

            migrationBuilder.Sql(
                "UPDATE clothing_order_line SET ready_notified_at = ready_at WHERE ready_at IS NOT NULL;"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "ready_notified_at", table: "clothing_order_line");
        }
    }
}
