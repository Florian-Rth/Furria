using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class NoDanceParts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.StopNotifyingChangesOf("act_part");
            migrationBuilder.DropTable(name: "act_part");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "act_part",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    act_id = table.Column<int>(type: "integer", nullable: false),
                    first_step_id = table.Column<int>(type: "integer", nullable: false),
                    last_step_id = table.Column<int>(type: "integer", nullable: false),
                    name = table.Column<string>(
                        type: "character varying(80)",
                        maxLength: 80,
                        nullable: false
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_act_part", x => x.id);
                    table.ForeignKey(
                        name: "fk_act_part_act_act_id",
                        column: x => x.act_id,
                        principalTable: "act",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_act_part_act_step_first_step_id",
                        column: x => x.first_step_id,
                        principalTable: "act_step",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_act_part_act_step_last_step_id",
                        column: x => x.last_step_id,
                        principalTable: "act_step",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_part_act_id",
                table: "act_part",
                column: "act_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_part_first_step_id",
                table: "act_part",
                column: "first_step_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_act_part_last_step_id",
                table: "act_part",
                column: "last_step_id"
            );

            migrationBuilder.NotifyChangesOf("act_part");
        }
    }
}
