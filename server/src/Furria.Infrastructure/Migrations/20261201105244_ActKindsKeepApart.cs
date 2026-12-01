using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ActKindsKeepApart : Migration
    {
        private const string RuleKindsWithoutSpread =
            "kind IN ('First', 'Last', 'FirstHalf', 'SecondHalf', 'Early', 'Late', 'Before', 'After', 'Apart')";

        private const string RuleKindsWithSpread =
            "kind IN ('First', 'Last', 'FirstHalf', 'SecondHalf', 'Early', 'Late', 'Before', 'After', 'Apart', 'KindSpread')";

        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "spread_strength",
                table: "act_kind",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true
            );
            migrationBuilder.AddCheckConstraint(
                name: "ck_act_kind_spread_strength",
                table: "act_kind",
                sql: "spread_strength IS NULL OR spread_strength IN ('Must', 'Prefer')"
            );
            CreatePausedKinds(migrationBuilder);
            MoveSpreadRulesOntoKinds(migrationBuilder);
            DropRuleActKinds(migrationBuilder);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            RestoreRuleActKinds(migrationBuilder);
            RestoreSpreadRules(migrationBuilder);
            migrationBuilder.StopNotifyingChangesOf("running_order_paused_kind");
            migrationBuilder.DropTable(name: "running_order_paused_kind");
            migrationBuilder.DropCheckConstraint(
                name: "ck_act_kind_spread_strength",
                table: "act_kind"
            );
            migrationBuilder.DropColumn(name: "spread_strength", table: "act_kind");
        }

        private static void MoveSpreadRulesOntoKinds(MigrationBuilder migrationBuilder) =>
            migrationBuilder.Sql(
                """
                UPDATE act_kind
                SET spread_strength = CASE WHEN spread.has_must THEN 'Must' ELSE 'Prefer' END
                FROM (
                    SELECT act_kind_id, bool_or(strength = 'Must') AS has_must
                    FROM running_order_rule
                    WHERE kind = 'KindSpread' AND act_kind_id IS NOT NULL
                    GROUP BY act_kind_id
                ) AS spread
                WHERE act_kind.id = spread.act_kind_id;

                INSERT INTO running_order_paused_kind (calendar_entry_id, act_kind_id)
                SELECT running_order.calendar_entry_id, act_kind.id
                FROM running_order
                CROSS JOIN act_kind
                WHERE act_kind.spread_strength IS NOT NULL
                    AND NOT EXISTS (
                        SELECT 1 FROM running_order_rule AS rule
                        WHERE rule.kind = 'KindSpread'
                            AND rule.calendar_entry_id = running_order.calendar_entry_id
                            AND rule.act_kind_id = act_kind.id
                    );

                DELETE FROM running_order_rule WHERE kind = 'KindSpread';
                """
            );

        private static void DropRuleActKinds(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_running_order_rule_act_kind_act_kind_id",
                table: "running_order_rule"
            );
            migrationBuilder.DropIndex(
                name: "ix_running_order_rule_act_kind_id",
                table: "running_order_rule"
            );
            migrationBuilder.DropColumn(name: "act_kind_id", table: "running_order_rule");
            migrationBuilder.DropCheckConstraint(
                name: "ck_running_order_rule_kind",
                table: "running_order_rule"
            );
            migrationBuilder.AddCheckConstraint(
                name: "ck_running_order_rule_kind",
                table: "running_order_rule",
                sql: RuleKindsWithoutSpread
            );
        }

        private static void CreatePausedKinds(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "running_order_paused_kind",
                columns: table => new
                {
                    calendar_entry_id = table.Column<int>(type: "integer", nullable: false),
                    act_kind_id = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "pk_running_order_paused_kind",
                        x => new { x.calendar_entry_id, x.act_kind_id }
                    );
                    table.ForeignKey(
                        name: "fk_running_order_paused_kind_act_kind_act_kind_id",
                        column: x => x.act_kind_id,
                        principalTable: "act_kind",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_running_order_paused_kind_running_order_calendar_entry_id",
                        column: x => x.calendar_entry_id,
                        principalTable: "running_order",
                        principalColumn: "calendar_entry_id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );
            migrationBuilder.CreateIndex(
                name: "ix_running_order_paused_kind_act_kind_id",
                table: "running_order_paused_kind",
                column: "act_kind_id"
            );
            migrationBuilder.NotifyChangesOf("running_order_paused_kind");
        }

        private static void RestoreRuleActKinds(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_running_order_rule_kind",
                table: "running_order_rule"
            );
            migrationBuilder.AddCheckConstraint(
                name: "ck_running_order_rule_kind",
                table: "running_order_rule",
                sql: RuleKindsWithSpread
            );
            migrationBuilder.AddColumn<int>(
                name: "act_kind_id",
                table: "running_order_rule",
                type: "integer",
                nullable: true
            );
            migrationBuilder.CreateIndex(
                name: "ix_running_order_rule_act_kind_id",
                table: "running_order_rule",
                column: "act_kind_id"
            );
            migrationBuilder.AddForeignKey(
                name: "fk_running_order_rule_act_kind_act_kind_id",
                table: "running_order_rule",
                column: "act_kind_id",
                principalTable: "act_kind",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );
        }

        private static void RestoreSpreadRules(MigrationBuilder migrationBuilder) =>
            migrationBuilder.Sql(
                """
                INSERT INTO running_order_rule (calendar_entry_id, kind, strength, act_kind_id)
                SELECT running_order.calendar_entry_id, 'KindSpread', act_kind.spread_strength, act_kind.id
                FROM running_order
                CROSS JOIN act_kind
                WHERE act_kind.spread_strength IS NOT NULL
                    AND NOT EXISTS (
                        SELECT 1 FROM running_order_paused_kind AS paused
                        WHERE paused.calendar_entry_id = running_order.calendar_entry_id
                            AND paused.act_kind_id = act_kind.id
                    );
                """
            );
    }
}
