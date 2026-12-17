using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class PrintTemplateParts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "uq_print_template_slot_placement",
                table: "print_template_slot"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_print_template_slot_lettering",
                table: "print_template_slot"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_print_logo_one_owner",
                table: "print_logo"
            );

            migrationBuilder.AddColumn<double>(
                name: "box_height",
                table: "print_template_slot",
                type: "double precision",
                nullable: false,
                defaultValue: 1.0
            );

            migrationBuilder.AddColumn<double>(
                name: "box_left",
                table: "print_template_slot",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0
            );

            migrationBuilder.AddColumn<double>(
                name: "box_top",
                table: "print_template_slot",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0
            );

            migrationBuilder.AddColumn<double>(
                name: "box_width",
                table: "print_template_slot",
                type: "double precision",
                nullable: false,
                defaultValue: 1.0
            );

            migrationBuilder.AddColumn<string>(
                name: "fill",
                table: "print_template_slot",
                type: "character varying(32)",
                maxLength: 32,
                nullable: false,
                defaultValue: "Member"
            );

            migrationBuilder.AddColumn<string>(
                name: "fixed_text",
                table: "print_template_slot",
                type: "character varying(60)",
                maxLength: 60,
                nullable: true
            );

            migrationBuilder.Sql(
                """
                UPDATE print_template_slot AS slot
                SET box_height = fitted.share, box_top = (1 - fitted.share) / 2
                FROM (
                    SELECT inner_slot.id,
                           LEAST(1, GREATEST(0.03, inner_slot.text_height_mm / AVG(area.max_height_mm)))::double precision AS share
                    FROM print_template_slot AS inner_slot
                    JOIN print_area AS area ON area.placement = inner_slot.placement
                    WHERE inner_slot.text_height_mm IS NOT NULL
                    GROUP BY inner_slot.id, inner_slot.text_height_mm
                ) AS fitted
                WHERE fitted.id = slot.id;
                """
            );

            migrationBuilder.DropColumn(name: "text_height_mm", table: "print_template_slot");

            migrationBuilder.AddColumn<int>(
                name: "fixed_logo_id",
                table: "print_template_slot",
                type: "integer",
                nullable: true
            );

            migrationBuilder.Sql(
                """
                ALTER TABLE print_template_slot ALTER COLUMN box_height DROP DEFAULT;
                ALTER TABLE print_template_slot ALTER COLUMN box_left DROP DEFAULT;
                ALTER TABLE print_template_slot ALTER COLUMN box_top DROP DEFAULT;
                ALTER TABLE print_template_slot ALTER COLUMN box_width DROP DEFAULT;
                ALTER TABLE print_template_slot ALTER COLUMN fill DROP DEFAULT;
                """
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_template_slot_fixed_logo_id",
                table: "print_template_slot",
                column: "fixed_logo_id",
                filter: "fixed_logo_id IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_template_slot_print_template_id",
                table: "print_template_slot",
                column: "print_template_id"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_template_slot_box",
                table: "print_template_slot",
                sql: "box_left >= 0 AND box_top >= 0 AND box_width > 0 AND box_height > 0 AND box_left + box_width <= 1.00001 AND box_top + box_height <= 1.00001"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_template_slot_content",
                table: "print_template_slot",
                sql: "(fill = 'Member' AND fixed_text IS NULL AND fixed_logo_id IS NULL AND (\n    (element = 'Logo' AND max_chars IS NULL)\n    OR (element = 'Text' AND max_chars BETWEEN 1 AND 30)\n    OR (element = 'Number' AND max_chars BETWEEN 1 AND 3)))\nOR (fill = 'GroupName' AND element = 'Text' AND fixed_text IS NULL AND fixed_logo_id IS NULL AND max_chars IS NULL)\nOR (fill = 'Fixed' AND max_chars IS NULL AND (\n    (element = 'Text' AND btrim(fixed_text) <> '' AND fixed_text IS NOT NULL AND fixed_logo_id IS NULL)\n    OR (element = 'Logo' AND fixed_text IS NULL AND fixed_logo_id IS NOT NULL)))"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_template_slot_fill",
                table: "print_template_slot",
                sql: "fill IN ('Member', 'Fixed', 'GroupName')"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_template_slot_font_use",
                table: "print_template_slot",
                sql: "(element = 'Logo') = (font_key IS NULL)"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_logo_one_owner",
                table: "print_logo",
                sql: "num_nonnulls(owner_group_id, owner_person_id) <= 1"
            );

            migrationBuilder.AddForeignKey(
                name: "fk_print_template_slot_print_logo_fixed_logo_id",
                table: "print_template_slot",
                column: "fixed_logo_id",
                principalTable: "print_logo",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DELETE FROM print_template_slot WHERE fill <> 'Member';");

            migrationBuilder.DropForeignKey(
                name: "fk_print_template_slot_print_logo_fixed_logo_id",
                table: "print_template_slot"
            );

            migrationBuilder.DropIndex(
                name: "ix_print_template_slot_fixed_logo_id",
                table: "print_template_slot"
            );

            migrationBuilder.DropIndex(
                name: "ix_print_template_slot_print_template_id",
                table: "print_template_slot"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_print_template_slot_box",
                table: "print_template_slot"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_print_template_slot_content",
                table: "print_template_slot"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_print_template_slot_fill",
                table: "print_template_slot"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_print_template_slot_font_use",
                table: "print_template_slot"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_print_logo_one_owner",
                table: "print_logo"
            );

            migrationBuilder.DropColumn(name: "box_height", table: "print_template_slot");

            migrationBuilder.DropColumn(name: "box_left", table: "print_template_slot");

            migrationBuilder.DropColumn(name: "box_top", table: "print_template_slot");

            migrationBuilder.DropColumn(name: "box_width", table: "print_template_slot");

            migrationBuilder.DropColumn(name: "fill", table: "print_template_slot");

            migrationBuilder.DropColumn(name: "fixed_text", table: "print_template_slot");

            migrationBuilder.DropColumn(name: "fixed_logo_id", table: "print_template_slot");

            migrationBuilder.AddColumn<int>(
                name: "text_height_mm",
                table: "print_template_slot",
                type: "integer",
                nullable: true
            );

            migrationBuilder.Sql(
                """
                DELETE FROM print_template_slot AS slot
                USING print_template_slot AS earlier
                WHERE slot.print_template_id = earlier.print_template_id
                  AND slot.placement = earlier.placement
                  AND slot.id > earlier.id;
                UPDATE print_template_slot
                SET text_height_mm = CASE element WHEN 'Text' THEN 60 WHEN 'Number' THEN 200 END;
                DELETE FROM print_logo WHERE owner_group_id IS NULL AND owner_person_id IS NULL;
                """
            );

            migrationBuilder.CreateIndex(
                name: "uq_print_template_slot_placement",
                table: "print_template_slot",
                columns: new[] { "print_template_id", "placement" },
                unique: true
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_template_slot_lettering",
                table: "print_template_slot",
                sql: "(element = 'Logo' AND max_chars IS NULL AND font_key IS NULL AND text_height_mm IS NULL)\nOR (element = 'Text' AND max_chars BETWEEN 1 AND 30 AND font_key IS NOT NULL AND text_height_mm BETWEEN 10 AND 300)\nOR (element = 'Number' AND max_chars BETWEEN 1 AND 3 AND font_key IS NOT NULL AND text_height_mm BETWEEN 10 AND 300)"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_print_logo_one_owner",
                table: "print_logo",
                sql: "num_nonnulls(owner_group_id, owner_person_id) = 1"
            );
        }
    }
}
