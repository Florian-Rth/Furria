using System;
using Furria.Infrastructure.Changes;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Furria.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ClothingCatalogue : Migration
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
                name: "owner_clothing_article_id",
                table: "media_item",
                type: "integer",
                nullable: true
            );

            migrationBuilder.AddColumn<string>(
                name: "owner_clothing_photo_side",
                table: "media_item",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true
            );

            migrationBuilder.CreateTable(
                name: "clothing_article",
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
                    kind = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    category = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    base_price_cents = table.Column<int>(type: "integer", nullable: false),
                    silhouette = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    front_photo_id = table.Column<int>(type: "integer", nullable: true),
                    back_photo_id = table.Column<int>(type: "integer", nullable: true),
                    is_personalisable = table.Column<bool>(type: "boolean", nullable: false),
                    audience = table.Column<string>(
                        type: "character varying(32)",
                        maxLength: 32,
                        nullable: false
                    ),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    archived_at = table.Column<DateTimeOffset>(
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
                    table.PrimaryKey("pk_clothing_article", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_article_audience",
                        "audience IN ('AllMembers', 'Groups')"
                    );
                    table.CheckConstraint(
                        "ck_clothing_article_base_price",
                        "base_price_cents >= 0 AND base_price_cents <= 100000"
                    );
                    table.CheckConstraint(
                        "ck_clothing_article_category",
                        "category IN ('Tops', 'Jackets', 'Headwear', 'Accessories', 'Uniform')"
                    );
                    table.CheckConstraint("ck_clothing_article_kind", "kind IN ('Sale', 'Loan')");
                    table.CheckConstraint(
                        "ck_clothing_article_loan_is_free",
                        "kind <> 'Loan' OR base_price_cents = 0"
                    );
                    table.CheckConstraint("ck_clothing_article_name", "btrim(name) <> ''");
                    table.CheckConstraint(
                        "ck_clothing_article_photos_apart",
                        "front_photo_id IS NULL OR back_photo_id IS NULL OR front_photo_id <> back_photo_id"
                    );
                    table.CheckConstraint(
                        "ck_clothing_article_silhouette",
                        "silhouette IN ('Hoodie', 'TShirt', 'Polo', 'Softshell', 'Jacket', 'UniformJacket', 'Trousers', 'Beanie', 'Cap', 'Hat', 'Scarf')"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_article_media_item_back_photo_id",
                        column: x => x.back_photo_id,
                        principalTable: "media_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                    table.ForeignKey(
                        name: "fk_clothing_article_media_item_front_photo_id",
                        column: x => x.front_photo_id,
                        principalTable: "media_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_article_group",
                columns: table => new
                {
                    clothing_article_id = table.Column<int>(type: "integer", nullable: false),
                    group_id = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "pk_clothing_article_group",
                        x => new { x.clothing_article_id, x.group_id }
                    );
                    table.ForeignKey(
                        name: "fk_clothing_article_group_clothing_article_clothing_article_id",
                        column: x => x.clothing_article_id,
                        principalTable: "clothing_article",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                    table.ForeignKey(
                        name: "fk_clothing_article_group_group_group_id",
                        column: x => x.group_id,
                        principalTable: "group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            migrationBuilder.CreateTable(
                name: "clothing_variant",
                columns: table => new
                {
                    id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    clothing_article_id = table.Column<int>(type: "integer", nullable: false),
                    colour_name = table.Column<string>(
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
                    size = table.Column<string>(
                        type: "character varying(16)",
                        maxLength: 16,
                        nullable: false,
                        collation: "de-DE-x-icu"
                    ),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    surcharge_cents = table.Column<int>(type: "integer", nullable: false),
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
                    table.PrimaryKey("pk_clothing_variant", x => x.id);
                    table.CheckConstraint(
                        "ck_clothing_variant_colour_hex",
                        "colour_hex ~ '^#[0-9A-F]{6}$'"
                    );
                    table.CheckConstraint(
                        "ck_clothing_variant_colour_name",
                        "btrim(colour_name) <> ''"
                    );
                    table.CheckConstraint("ck_clothing_variant_size", "btrim(size) <> ''");
                    table.CheckConstraint(
                        "ck_clothing_variant_surcharge",
                        "surcharge_cents >= 0 AND surcharge_cents <= 10000"
                    );
                    table.ForeignKey(
                        name: "fk_clothing_variant_clothing_article_clothing_article_id",
                        column: x => x.clothing_article_id,
                        principalTable: "clothing_article",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict
                    );
                }
            );

            migrationBuilder.CreateIndex(
                name: "ix_media_item_owner_clothing_article_id",
                table: "media_item",
                column: "owner_clothing_article_id",
                filter: "owner_clothing_article_id IS NOT NULL"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_clothing_photo_side",
                table: "media_item",
                sql: "(owner_kind = 'ClothingArticle' AND owner_clothing_photo_side IN ('Front', 'Back'))\nOR (owner_kind <> 'ClothingArticle' AND owner_clothing_photo_side IS NULL)"
            );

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

            migrationBuilder.CreateIndex(
                name: "ix_clothing_article_back_photo_id",
                table: "clothing_article",
                column: "back_photo_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_article_front_photo_id",
                table: "clothing_article",
                column: "front_photo_id",
                unique: true
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_article_sort_order",
                table: "clothing_article",
                column: "sort_order"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_article_group_group_id",
                table: "clothing_article_group",
                column: "group_id"
            );

            migrationBuilder.CreateIndex(
                name: "ix_clothing_variant_clothing_article_id",
                table: "clothing_variant",
                column: "clothing_article_id"
            );

            migrationBuilder.Sql(
                """
                ALTER TABLE clothing_variant
                ADD CONSTRAINT uq_clothing_variant_identity
                UNIQUE (clothing_article_id, colour_name, size) DEFERRABLE INITIALLY IMMEDIATE;
                """
            );

            migrationBuilder.AddForeignKey(
                name: "fk_media_item_clothing_article_owner_clothing_article_id",
                table: "media_item",
                column: "owner_clothing_article_id",
                principalTable: "clothing_article",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade
            );

            migrationBuilder.NotifyChangesOf("clothing_article");
            migrationBuilder.NotifyChangesOf("clothing_article_group");
            migrationBuilder.NotifyChangesOf("clothing_variant");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DELETE FROM media_item WHERE owner_kind = 'ClothingArticle';");

            migrationBuilder.DropForeignKey(
                name: "fk_media_item_clothing_article_owner_clothing_article_id",
                table: "media_item"
            );

            migrationBuilder.DropTable(name: "clothing_article_group");

            migrationBuilder.DropTable(name: "clothing_variant");

            migrationBuilder.DropTable(name: "clothing_article");

            migrationBuilder.DropIndex(
                name: "ix_media_item_owner_clothing_article_id",
                table: "media_item"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_media_item_clothing_photo_side",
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

            migrationBuilder.DropColumn(name: "owner_clothing_article_id", table: "media_item");

            migrationBuilder.DropColumn(name: "owner_clothing_photo_side", table: "media_item");

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_owner",
                table: "media_item",
                sql: "(owner_kind = 'Person' AND owner_person_id IS NOT NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind = 'Group' AND owner_group_id IS NOT NULL AND owner_person_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind = 'NewsPost' AND owner_news_post_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind = 'Event' AND owner_event_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind = 'Act' AND owner_act_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind = 'Session' AND owner_session_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind IN ('Gallery', 'Website') AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind = 'UploadLink' AND owner_upload_link_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_intake_id IS NULL)\nOR (owner_kind = 'Intake' AND owner_intake_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL)"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_owner_kind",
                table: "media_item",
                sql: "owner_kind IN ('Person', 'Group', 'Gallery', 'NewsPost', 'Website', 'Event', 'Act', 'Session', 'UploadLink', 'Intake')"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_media_item_photo_only",
                table: "media_item",
                sql: "owner_kind NOT IN ('Website', 'Event', 'Session', 'Intake') OR kind = 'Photo'"
            );
        }
    }
}
