using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingSlotTextHeight : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_print_template_slot_lettering",
                table: "print_template_slot"
            );

            migrationBuilder.AddColumn<int>(
                name: "text_height_mm",
                table: "print_template_slot",
                type: "integer",
                nullable: true
            );

            migrationBuilder.Sql(
                "UPDATE print_template_slot SET text_height_mm = CASE element WHEN 'Text' THEN 60 WHEN 'Number' THEN 200 END WHERE element IN ('Text', 'Number');"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_template_slot_lettering",
                table: "print_template_slot",
                sql: "(element = 'Logo' AND max_chars IS NULL AND font_key IS NULL AND text_height_mm IS NULL)\nOR (element = 'Text' AND max_chars BETWEEN 1 AND 30 AND font_key IS NOT NULL AND text_height_mm BETWEEN 10 AND 300)\nOR (element = 'Number' AND max_chars BETWEEN 1 AND 3 AND font_key IS NOT NULL AND text_height_mm BETWEEN 10 AND 300)"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_print_template_slot_lettering",
                table: "print_template_slot"
            );

            migrationBuilder.DropColumn(name: "text_height_mm", table: "print_template_slot");

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_template_slot_lettering",
                table: "print_template_slot",
                sql: "(element = 'Logo' AND max_chars IS NULL AND font_key IS NULL)\nOR (element = 'Text' AND max_chars BETWEEN 1 AND 30 AND font_key IS NOT NULL)\nOR (element = 'Number' AND max_chars BETWEEN 1 AND 3 AND font_key IS NOT NULL)"
            );
        }
    }
}
