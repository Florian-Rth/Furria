using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingPersonalisationSetup : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(name: "ck_media_item_owner", table: "media_item");

            migrationBuilder.DropCheckConstraint(
                name: "ck_media_item_owner_kind",
                table: "media_item"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_media_item_photo_only",
                table: "media_item"
            );

            migrationBuilder.AddColumn<int>(
                name: "owner_print_logo_id",
                table: "media_item",
                type: "integer",
                nullable: true
            );

            migrationBuilder.CreateTable(
                name: "clothing_settings",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false),
                    print_rate_cents_per_cm = table.Column<int>(type: "integer", nullable: false),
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
                    table.PrimaryKey("pk_clothing_settings", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_settings_print_rate",
                        "print_rate_cents_per_cm >= 0 AND print_rate_cents_per_cm <= 10000"
                    );
                    table.CheckConstraint("ck_clothing_settings_single", "id = 1");
                }
            );

            migrationBuilder.CreateTable(
                name: "plot_foil",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    name = table.Column<string>(
                        type: "character varying(40)",
                        maxLength: 40,
                        nullable: false,
                        collation: "de-DE-x-icu"
                    ),
                    colour_hex = table.Column<string>(
                        type: "character varying(7)",
                        maxLength: 7,
                        nullable: false
                    ),
                    material = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    is_in_stock = table.Column<bool>(type: "boolean", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    retired_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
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
                    table.PrimaryKey("pk_plot_foil", x => x.id);
                    table.CheckConstraint(
                        "ck_plot_foil_colour_hex",
                        "colour_hex ~ '^#[0-9A-F]{6}$'"
                    );
                    table.CheckConstraint(
                        "ck_plot_foil_material",
                        "material IN ('Flex', 'Flock', 'Glitter')"
                    );
                    table.CheckConstraint("ck_plot_foil_name", "btrim(name) <> ''");
                    table.CheckConstraint(
                        "ck_plot_foil_retired_not_in_stock",
                        "retired_at IS NULL OR NOT is_in_stock"
                    );
                    table.CheckConstraint(
                        "ck_plot_foil_sort_order",
                        "sort_order >= 0 AND sort_order <= 10000"
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "print_area",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    clothing_article_id = table.Column<int>(type: "integer", nullable: false),
                    name = table.Column<string>(
                        type: "character varying(40)",
                        maxLength: 40,
                        nullable: false,
                        collation: "de-DE-x-icu"
                    ),
                    side = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    placement = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    rect_left = table.Column<double>(type: "double precision", nullable: false),
                    rect_top = table.Column<double>(type: "double precision", nullable: false),
                    rect_width = table.Column<double>(type: "double precision", nullable: false),
                    rect_height = table.Column<double>(type: "double precision", nullable: false),
                    max_width_mm = table.Column<int>(type: "integer", nullable: false),
                    max_height_mm = table.Column<int>(type: "integer", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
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
                    table.PrimaryKey("pk_print_area", x => x.id);
                    table.CheckConstraint(
                        "ck_print_area_max_size",
                        "max_width_mm BETWEEN 10 AND 600 AND max_height_mm BETWEEN 10 AND 600"
                    );
                    table.CheckConstraint("ck_print_area_name", "btrim(name) <> ''");
                    table.CheckConstraint(
                        "ck_print_area_placement",
                        "placement IN ('BreastLeft', 'BreastRight', 'FrontCenter', 'BackTop', 'BackCenter', 'BackBottom', 'SleeveLeft', 'SleeveRight')"
                    );
                    table.CheckConstraint(
                        "ck_print_area_rectangle",
                        "rect_left >= 0 AND rect_top >= 0 AND rect_width > 0 AND rect_height > 0 AND rect_left + rect_width <= 1.000001 AND rect_top + rect_height <= 1.000001"
                    );
                    table.CheckConstraint("ck_print_area_side", "side IN ('Front', 'Back')");
                    table.ForeignKey(
                        name: "fk_print_area_clothing_article_clothing_article_id",
                        column: x => x.clothing_article_id,
                        principalTable: "clothing_article",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "print_logo",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    owner_group_id = table.Column<int>(type: "integer", nullable: true),
                    owner_person_id = table.Column<int>(type: "integer", nullable: true),
                    name = table.Column<string>(
                        type: "character varying(60)",
                        maxLength: 60,
                        nullable: false,
                        collation: "de-DE-x-icu"
                    ),
                    kind = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    svg_markup = table.Column<string>(type: "text", nullable: true),
                    image_id = table.Column<int>(type: "integer", nullable: true),
                    created_by_person_id = table.Column<int>(type: "integer", nullable: true),
                    hidden_at = table.Column<DateTimeOffset>(
                        type: "timestamp with time zone",
                        nullable: true
                    ),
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
                    table.PrimaryKey("pk_print_logo", x => x.id);
                    table.CheckConstraint(
                        "ck_print_logo_artwork",
                        "(kind = 'Vector' AND svg_markup IS NOT NULL AND image_id IS NULL)\nOR (kind = 'Raster' AND svg_markup IS NULL)"
                    );
                    table.CheckConstraint("ck_print_logo_kind", "kind IN ('Vector', 'Raster')");
                    table.CheckConstraint("ck_print_logo_name", "btrim(name) <> ''");
                    table.CheckConstraint(
                        "ck_print_logo_one_owner",
                        "num_nonnulls(owner_group_id, owner_person_id) = 1"
                    );
                    table.CheckConstraint(
                        "ck_print_logo_svg_size",
                        "svg_markup IS NULL OR octet_length(svg_markup) <= 262144"
                    );
                    table.ForeignKey(
                        name: "fk_print_logo_group_owner_group_id",
                        column: x => x.owner_group_id,
                        principalTable: "group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_print_logo_media_item_image_id",
                        column: x => x.image_id,
                        principalTable: "media_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_print_logo_person_created_by_person_id",
                        column: x => x.created_by_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_print_logo_person_owner_person_id",
                        column: x => x.owner_person_id,
                        principalTable: "person",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "print_template",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    name = table.Column<string>(
                        type: "character varying(60)",
                        maxLength: 60,
                        nullable: false,
                        collation: "de-DE-x-icu"
                    ),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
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
                    table.PrimaryKey("pk_print_template", x => x.id);
                    table.CheckConstraint("ck_print_template_name", "btrim(name) <> ''");
                    table.CheckConstraint(
                        "ck_print_template_sort_order",
                        "sort_order >= 0 AND sort_order <= 10000"
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "print_template_slot",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    print_template_id = table.Column<int>(type: "integer", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    placement = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    element = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    max_chars = table.Column<int>(type: "integer", nullable: true),
                    font_key = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: true
                    ),
                    plot_foil_id = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_print_template_slot", x => x.id);
                    table.CheckConstraint(
                        "ck_print_template_slot_element",
                        "element IN ('Logo', 'Text', 'Number')"
                    );
                    table.CheckConstraint(
                        "ck_print_template_slot_font",
                        "font_key IS NULL OR font_key IN ('Block', 'Clear', 'Classic', 'Script')"
                    );
                    table.CheckConstraint(
                        "ck_print_template_slot_lettering",
                        "(element = 'Logo' AND max_chars IS NULL AND font_key IS NULL)\nOR (element = 'Text' AND max_chars BETWEEN 1 AND 30 AND font_key IS NOT NULL)\nOR (element = 'Number' AND max_chars BETWEEN 1 AND 3 AND font_key IS NOT NULL)"
                    );
                    table.CheckConstraint(
                        "ck_print_template_slot_placement",
                        "placement IN ('BreastLeft', 'BreastRight', 'FrontCenter', 'BackTop', 'BackCenter', 'BackBottom', 'SleeveLeft', 'SleeveRight')"
                    );
                    table.ForeignKey(
                        name: "fk_print_template_slot_plot_foil_plot_foil_id",
                        column: x => x.plot_foil_id,
                        principalTable: "plot_foil",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                    table.ForeignKey(
                        name: "fk_print_template_slot_print_template_print_template_id",
                        column: x => x.print_template_id,
                        principalTable: "print_template",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_media_item_owner_print_logo_id",
                table: "media_item",
                column: "owner_print_logo_id",
                filter: "owner_print_logo_id IS NOT NULL"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_owner",
                table: "media_item",
                sql: "(owner_kind = 'Person' AND owner_person_id IS NOT NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'Group' AND owner_group_id IS NOT NULL AND owner_person_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'NewsPost' AND owner_news_post_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'Event' AND owner_event_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'Act' AND owner_act_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'Session' AND owner_session_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind IN ('Gallery', 'Website') AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'UploadLink' AND owner_upload_link_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'Intake' AND owner_intake_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'ClothingArticle' AND owner_clothing_article_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_print_logo_id IS NULL)\nOR (owner_kind = 'PrintLogo' AND owner_print_logo_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_owner_kind",
                table: "media_item",
                sql: "owner_kind IN ('Person', 'Group', 'Gallery', 'NewsPost', 'Website', 'Event', 'Act', 'Session', 'UploadLink', 'Intake', 'ClothingArticle', 'PrintLogo')"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_photo_only",
                table: "media_item",
                sql: "owner_kind NOT IN ('Website', 'Event', 'Session', 'Intake', 'ClothingArticle', 'PrintLogo') OR kind = 'Photo'"
            );

            migrationBuilder.CreateIndex(
                name: "ix_plot_foil_sort_order",
                table: "plot_foil",
                column: "sort_order"
            );

            migrationBuilder.CreateIndex(
                name: "uq_print_area_placement",
                table: "print_area",
                columns: new[] { "clothing_article_id", "placement" },
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_logo_created_by_person_id",
                table: "print_logo",
                column: "created_by_person_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_logo_image_id",
                table: "print_logo",
                column: "image_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_logo_owner_group_id",
                table: "print_logo",
                column: "owner_group_id",
                filter: "owner_group_id IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_logo_owner_person_id",
                table: "print_logo",
                column: "owner_person_id",
                filter: "owner_person_id IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_template_sort_order",
                table: "print_template",
                column: "sort_order"
            );

            migrationBuilder.CreateIndex(
                name: "ix_print_template_slot_plot_foil_id",
                table: "print_template_slot",
                column: "plot_foil_id"
            );

            migrationBuilder.CreateIndex(
                name: "uq_print_template_slot_placement",
                table: "print_template_slot",
                columns: new[] { "print_template_id", "placement" },
                unique: true
            );

            migrationBuilder.AddForeignKey(
                name: "fk_media_item_print_logo_owner_print_logo_id",
                table: "media_item",
                column: "owner_print_logo_id",
                principalTable: "print_logo",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade
            );

            migrationBuilder.NotifyChangesOf("clothing_settings");
            migrationBuilder.NotifyChangesOf("plot_foil");
            migrationBuilder.NotifyChangesOf("print_area");
            migrationBuilder.NotifyChangesOf("print_template");
            migrationBuilder.NotifyChangesOf("print_template_slot");
            migrationBuilder.NotifyChangesOf("print_logo");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_media_item_print_logo_owner_print_logo_id",
                table: "media_item"
            );

            migrationBuilder.DropTable(name: "clothing_settings");

            migrationBuilder.DropTable(name: "print_area");

            migrationBuilder.DropTable(name: "print_logo");

            migrationBuilder.DropTable(name: "print_template_slot");

            migrationBuilder.DropTable(name: "plot_foil");

            migrationBuilder.DropTable(name: "print_template");

            migrationBuilder.DropIndex(
                name: "ix_media_item_owner_print_logo_id",
                table: "media_item"
            );

            migrationBuilder.DropCheckConstraint(name: "ck_media_item_owner", table: "media_item");

            migrationBuilder.DropCheckConstraint(
                name: "ck_media_item_owner_kind",
                table: "media_item"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_media_item_photo_only",
                table: "media_item"
            );

            migrationBuilder.DropColumn(name: "owner_print_logo_id", table: "media_item");

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_owner",
                table: "media_item",
                sql: "(owner_kind = 'Person' AND owner_person_id IS NOT NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'Group' AND owner_group_id IS NOT NULL AND owner_person_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'NewsPost' AND owner_news_post_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'Event' AND owner_event_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'Act' AND owner_act_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'Session' AND owner_session_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind IN ('Gallery', 'Website') AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'UploadLink' AND owner_upload_link_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'Intake' AND owner_intake_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_clothing_article_id IS NULL)\nOR (owner_kind = 'ClothingArticle' AND owner_clothing_article_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_owner_kind",
                table: "media_item",
                sql: "owner_kind IN ('Person', 'Group', 'Gallery', 'NewsPost', 'Website', 'Event', 'Act', 'Session', 'UploadLink', 'Intake', 'ClothingArticle')"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_photo_only",
                table: "media_item",
                sql: "owner_kind NOT IN ('Website', 'Event', 'Session', 'Intake', 'ClothingArticle') OR kind = 'Photo'"
            );
        }
    }
}
