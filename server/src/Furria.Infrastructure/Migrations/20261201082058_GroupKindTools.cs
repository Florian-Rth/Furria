using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class GroupKindTools : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "group_kind_tool",
                columns: table => new
                {
                    group_kind_id = table.Column<int>(type: "integer", nullable: false),
                    tool = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_group_kind_tool", x => new { x.group_kind_id, x.tool });
                    table.CheckConstraint("ck_group_kind_tool_tool", "tool IN ('RehearsalRoom')");
                    table.ForeignKey(
                        name: "fk_group_kind_tool_group_kind_group_kind_id",
                        column: x => x.group_kind_id,
                        principalTable: "group_kind",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.Sql(
                """
                INSERT INTO group_kind_tool (group_kind_id, tool)
                SELECT DISTINCT g.group_kind_id, 'RehearsalRoom'
                FROM act a
                JOIN "group" g ON g.id = a.group_id
                WHERE a.kind = 'Dance' AND g.group_kind_id IS NOT NULL;
                """
            );

            migrationBuilder.NotifyChangesOf("group_kind_tool");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "group_kind_tool");
        }
    }
}
