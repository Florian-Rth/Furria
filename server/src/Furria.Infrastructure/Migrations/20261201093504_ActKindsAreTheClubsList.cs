using Furria.Core.Club;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ActKindsAreTheClubsList : Migration
    {
        private const string LegacyLabels = """
            (VALUES ('Dance', 'Tanz'), ('Speech', 'Rede'), ('Music', 'Musik'), ('Show', 'Show'))
                AS legacy (kind, label)
            """;

        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            CreateActKinds(migrationBuilder);
            MirrorGroupKinds(migrationBuilder);
            migrationBuilder.AddColumn<int>(
                name: "act_kind_id",
                table: "act",
                type: "integer",
                nullable: true
            );
            migrationBuilder.AddColumn<int>(
                name: "act_kind_id",
                table: "running_order_rule",
                type: "integer",
                nullable: true
            );
            AddOwnKindsForLegacyKinds(migrationBuilder);
            MapActsAndRules(migrationBuilder);
            DropLegacyKinds(migrationBuilder);
            TieSessionsToGroups(
                migrationBuilder,
                ClubSession.RelevantYearOf(ClubClock.Today(TimeProvider.System))
            );
            ConstrainActKinds(migrationBuilder);
            migrationBuilder.NotifyChangesOf("act_kind");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "kind",
                table: "act",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true
            );
            migrationBuilder.AddColumn<string>(
                name: "act_kind",
                table: "running_order_rule",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true
            );
            RestoreLegacyKinds(migrationBuilder);
            DropActKinds(migrationBuilder);
            RestoreLegacyConstraints(migrationBuilder);
        }

        private static void CreateActKinds(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "act_kind",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    name = table.Column<string>(
                        type: "character varying(80)",
                        maxLength: 80,
                        nullable: false,
                        collation: "de-DE-x-icu"
                    ),
                    group_kind_id = table.Column<int>(type: "integer", nullable: true),
                    archived_on = table.Column<DateOnly>(type: "date", nullable: true),
                    created_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false,
                        defaultValueSql: "now()"
                    ),
                    updated_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: false,
                        defaultValueSql: "now()"
                    ),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_act_kind", x => x.id);
                    table.ForeignKey(
                        name: "fk_act_kind_group_kind_group_kind_id",
                        column: x => x.group_kind_id,
                        principalTable: "group_kind",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );
            migrationBuilder.CreateIndex(
                name: "ix_act_kind_group_kind_id",
                table: "act_kind",
                column: "group_kind_id",
                unique: true
            );
            migrationBuilder.Sql(
                "CREATE UNIQUE INDEX ix_act_kind_name_active ON act_kind (lower(name)) WHERE archived_on IS NULL;"
            );
        }

        private static void MirrorGroupKinds(MigrationBuilder migrationBuilder) =>
            migrationBuilder.Sql(
                """
                INSERT INTO act_kind (name, group_kind_id, archived_on)
                SELECT name, id, archived_on FROM group_kind;
                """
            );

        private static void AddOwnKindsForLegacyKinds(MigrationBuilder migrationBuilder) =>
            migrationBuilder.Sql(
                $"""
                INSERT INTO act_kind (name)
                SELECT legacy.label
                FROM {LegacyLabels}
                WHERE (
                        EXISTS (SELECT 1 FROM act WHERE group_id IS NULL AND kind = legacy.kind)
                        OR EXISTS (SELECT 1 FROM running_order_rule WHERE act_kind = legacy.kind)
                    )
                    AND NOT EXISTS (
                        SELECT 1 FROM act_kind
                        WHERE archived_on IS NULL AND lower(name) = lower(legacy.label)
                    );
                """
            );

        private static void MapActsAndRules(MigrationBuilder migrationBuilder) =>
            migrationBuilder.Sql(
                $"""
                UPDATE act
                SET act_kind_id = act_kind.id
                FROM "group"
                JOIN act_kind ON act_kind.group_kind_id = "group".group_kind_id
                WHERE act.group_id = "group".id;

                UPDATE act
                SET act_kind_id = (
                    SELECT act_kind.id FROM act_kind
                    WHERE act_kind.archived_on IS NULL AND lower(act_kind.name) = lower(legacy.label)
                    ORDER BY act_kind.id
                    LIMIT 1
                )
                FROM {LegacyLabels}
                WHERE act.group_id IS NULL AND act.kind = legacy.kind;

                DELETE FROM running_order_rule WHERE act_kind = 'Point';

                UPDATE running_order_rule
                SET act_kind_id = (
                    SELECT act_kind.id FROM act_kind
                    WHERE act_kind.archived_on IS NULL AND lower(act_kind.name) = lower(legacy.label)
                    ORDER BY act_kind.id
                    LIMIT 1
                )
                FROM {LegacyLabels}
                WHERE running_order_rule.act_kind = legacy.kind;
                """
            );

        private static void TieSessionsToGroups(
            MigrationBuilder migrationBuilder,
            int relevantYear
        ) =>
            migrationBuilder.Sql(
                $"""
                UPDATE act SET session_year = {relevantYear}
                WHERE group_id IS NOT NULL AND session_year IS NULL;

                UPDATE act SET archived_at = now()
                WHERE group_id IS NULL AND session_year < {relevantYear} AND archived_at IS NULL;

                DELETE FROM act_frozen_cast_member
                WHERE act_id IN (SELECT id FROM act WHERE group_id IS NULL);

                UPDATE act SET session_year = NULL, cast_frozen_at = NULL
                WHERE group_id IS NULL AND session_year IS NOT NULL;
                """
            );

        private static void DropLegacyKinds(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_running_order_rule_act_kind",
                table: "running_order_rule"
            );
            migrationBuilder.DropCheckConstraint(name: "ck_act_kind", table: "act");
            migrationBuilder.DropCheckConstraint(name: "ck_act_timeless_kind", table: "act");
            migrationBuilder.DropColumn(name: "act_kind", table: "running_order_rule");
            migrationBuilder.DropColumn(name: "kind", table: "act");
        }

        private static void ConstrainActKinds(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddCheckConstraint(
                name: "ck_act_session_with_group",
                table: "act",
                sql: "(session_year IS NULL) = (group_id IS NULL)"
            );
            migrationBuilder.CreateIndex(
                name: "ix_act_act_kind_id",
                table: "act",
                column: "act_kind_id"
            );
            migrationBuilder.CreateIndex(
                name: "ix_running_order_rule_act_kind_id",
                table: "running_order_rule",
                column: "act_kind_id"
            );
            migrationBuilder.AddForeignKey(
                name: "fk_act_act_kind_act_kind_id",
                table: "act",
                column: "act_kind_id",
                principalTable: "act_kind",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );
            migrationBuilder.AddForeignKey(
                name: "fk_running_order_rule_act_kind_act_kind_id",
                table: "running_order_rule",
                column: "act_kind_id",
                principalTable: "act_kind",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );
            migrationBuilder.DropForeignKey(name: "fk_act_group_group_id", table: "act");
            migrationBuilder.AddForeignKey(
                name: "fk_act_group_group_id",
                table: "act",
                column: "group_id",
                principalTable: "group",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict
            );
        }

        private static void RestoreLegacyKinds(MigrationBuilder migrationBuilder) =>
            migrationBuilder.Sql(
                $"""
                UPDATE act SET kind = 'Dance'
                FROM "group"
                JOIN group_kind_tool ON group_kind_tool.group_kind_id = "group".group_kind_id
                WHERE act.group_id = "group".id AND group_kind_tool.tool = 'RehearsalRoom';

                UPDATE act SET kind = legacy.kind
                FROM act_kind, {LegacyLabels}
                WHERE act.kind IS NULL
                    AND act.act_kind_id = act_kind.id
                    AND lower(act_kind.name) = lower(legacy.label);

                UPDATE act SET kind = 'Show' WHERE kind IS NULL AND session_year IS NOT NULL;

                UPDATE running_order_rule SET act_kind = legacy.kind
                FROM act_kind, {LegacyLabels}
                WHERE running_order_rule.act_kind_id = act_kind.id
                    AND lower(act_kind.name) = lower(legacy.label);

                DELETE FROM running_order_rule
                WHERE act_kind_id IS NOT NULL AND act_kind IS NULL;
                """
            );

        private static void DropActKinds(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.StopNotifyingChangesOf("act_kind");
            migrationBuilder.DropCheckConstraint(name: "ck_act_session_with_group", table: "act");
            migrationBuilder.DropForeignKey(name: "fk_act_act_kind_act_kind_id", table: "act");
            migrationBuilder.DropForeignKey(
                name: "fk_running_order_rule_act_kind_act_kind_id",
                table: "running_order_rule"
            );
            migrationBuilder.DropIndex(name: "ix_act_act_kind_id", table: "act");
            migrationBuilder.DropIndex(
                name: "ix_running_order_rule_act_kind_id",
                table: "running_order_rule"
            );
            migrationBuilder.DropColumn(name: "act_kind_id", table: "act");
            migrationBuilder.DropColumn(name: "act_kind_id", table: "running_order_rule");
            migrationBuilder.DropTable(name: "act_kind");
        }

        private static void RestoreLegacyConstraints(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddCheckConstraint(
                name: "ck_running_order_rule_act_kind",
                table: "running_order_rule",
                sql: "act_kind IS NULL OR act_kind IN ('Dance', 'Speech', 'Music', 'Show', 'Point')"
            );
            migrationBuilder.AddCheckConstraint(
                name: "ck_act_kind",
                table: "act",
                sql: "kind IS NULL OR kind IN ('Dance', 'Speech', 'Music', 'Show', 'Point')"
            );
            migrationBuilder.AddCheckConstraint(
                name: "ck_act_timeless_kind",
                table: "act",
                sql: "session_year IS NULL OR (kind IS NOT NULL AND kind <> 'Point')"
            );
            migrationBuilder.DropForeignKey(name: "fk_act_group_group_id", table: "act");
            migrationBuilder.AddForeignKey(
                name: "fk_act_group_group_id",
                table: "act",
                column: "group_id",
                principalTable: "group",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull
            );
        }
    }
}
