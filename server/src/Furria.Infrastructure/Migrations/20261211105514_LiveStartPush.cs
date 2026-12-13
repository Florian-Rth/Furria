using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class LiveStartPush : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_outbox_live_push_live_evening_id_kind_act_id",
                table: "outbox_live_push"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_outbox_live_push_kind",
                table: "outbox_live_push"
            );

            migrationBuilder.AlterColumn<int>(
                name: "act_id",
                table: "outbox_live_push",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer"
            );

            migrationBuilder
                .CreateIndex(
                    name: "ix_outbox_live_push_live_evening_id_kind_act_id",
                    table: "outbox_live_push",
                    columns: new[] { "live_evening_id", "kind", "act_id" },
                    unique: true
                )
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.AddCheckConstraint(
                name: "ck_outbox_live_push_act",
                table: "outbox_live_push",
                sql: "(kind = 'Started') = (act_id IS NULL)"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_outbox_live_push_kind",
                table: "outbox_live_push",
                sql: "kind IN ('Call', 'OrderChanged', 'Started')"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_outbox_live_push_live_evening_id_kind_act_id",
                table: "outbox_live_push"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_outbox_live_push_act",
                table: "outbox_live_push"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_outbox_live_push_kind",
                table: "outbox_live_push"
            );

            migrationBuilder.AlterColumn<int>(
                name: "act_id",
                table: "outbox_live_push",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_outbox_live_push_live_evening_id_kind_act_id",
                table: "outbox_live_push",
                columns: new[] { "live_evening_id", "kind", "act_id" },
                unique: true
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_outbox_live_push_kind",
                table: "outbox_live_push",
                sql: "kind IN ('Call', 'OrderChanged')"
            );
        }
    }
}
