using Furria.Core.Clothing;
using Furria.Core.Media;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class MediaItemConfiguration : IEntityTypeConfiguration<MediaItem>
{
    private const int EnumLength = 32;

    private static readonly string KnownOwnerKinds = NamesOf<MediaOwnerKind>();
    private static readonly string KnownKinds = NamesOf<MediaKind>();
    private static readonly string KnownStates = NamesOf<MediaItemState>();
    private static readonly string KnownClothingPhotoSides = NamesOf<ClothingPhotoSide>();

    public void Configure(EntityTypeBuilder<MediaItem> builder)
    {
        builder.ToTable(
            "media_item",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_media_item_owner_kind",
                    $"owner_kind IN ({KnownOwnerKinds})"
                );
                table.HasCheckConstraint("ck_media_item_kind", $"kind IN ({KnownKinds})");
                table.HasCheckConstraint("ck_media_item_state", $"state IN ({KnownStates})");
                table.HasCheckConstraint(
                    "ck_media_item_owner",
                    $"""
                    (owner_kind = '{MediaOwnerKind.Person}' AND owner_person_id IS NOT NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.Group}' AND owner_group_id IS NOT NULL AND owner_person_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.NewsPost}' AND owner_news_post_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.Event}' AND owner_event_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.Act}' AND owner_act_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.Session}' AND owner_session_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind IN ('{MediaOwnerKind.Gallery}', '{MediaOwnerKind.Website}') AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.UploadLink}' AND owner_upload_link_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.Intake}' AND owner_intake_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_clothing_article_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.ClothingArticle}' AND owner_clothing_article_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_print_logo_id IS NULL)
                    OR (owner_kind = '{MediaOwnerKind.PrintLogo}' AND owner_print_logo_id IS NOT NULL AND owner_person_id IS NULL AND owner_group_id IS NULL AND owner_news_post_id IS NULL AND owner_event_id IS NULL AND owner_act_id IS NULL AND owner_session_id IS NULL AND owner_upload_link_id IS NULL AND owner_intake_id IS NULL AND owner_clothing_article_id IS NULL)
                    """
                );
                table.HasCheckConstraint(
                    "ck_media_item_photo_only",
                    $"owner_kind NOT IN ('{MediaOwnerKind.Website}', '{MediaOwnerKind.Event}', '{MediaOwnerKind.Session}', '{MediaOwnerKind.Intake}', '{MediaOwnerKind.ClothingArticle}', '{MediaOwnerKind.PrintLogo}') OR kind = '{MediaKind.Photo}'"
                );
                table.HasCheckConstraint(
                    "ck_media_item_clothing_photo_side",
                    $"""
                    (owner_kind = '{MediaOwnerKind.ClothingArticle}' AND owner_clothing_photo_side IN ({KnownClothingPhotoSides}))
                    OR (owner_kind <> '{MediaOwnerKind.ClothingArticle}' AND owner_clothing_photo_side IS NULL)
                    """
                );
                table.HasCheckConstraint(
                    "ck_media_item_audio_of_act",
                    $"kind <> '{MediaKind.Audio}' OR owner_kind = '{MediaOwnerKind.Act}'"
                );
                table.HasCheckConstraint(
                    "ck_media_item_act_media",
                    $"owner_kind <> '{MediaOwnerKind.Act}' OR kind IN ('{MediaKind.Audio}', '{MediaKind.Video}')"
                );
                table.HasCheckConstraint(
                    "ck_media_item_audio_facts",
                    $"""
                    (audio_sample_rate IS NULL AND audio_loudness_lufs IS NULL AND audio_true_peak_dbtp IS NULL AND audio_leading_silence_seconds IS NULL AND audio_first_beat_seconds IS NULL AND audio_tempo_bpm IS NULL AND audio_analysis_version IS NULL)
                    OR (kind = '{MediaKind.Audio}' AND audio_sample_rate > 0 AND audio_loudness_lufs IS NOT NULL AND audio_true_peak_dbtp IS NOT NULL AND audio_leading_silence_seconds >= 0 AND audio_analysis_version >= 1
                        AND (audio_first_beat_seconds IS NULL) = (audio_tempo_bpm IS NULL)
                        AND (audio_first_beat_seconds IS NULL OR audio_first_beat_seconds >= 0)
                        AND (audio_tempo_bpm IS NULL OR audio_tempo_bpm > 0))
                    """
                );
                table.HasCheckConstraint("ck_media_item_byte_size", "byte_size > 0");
                table.HasCheckConstraint(
                    "ck_media_item_uploader_name",
                    "uploader_name IS NULL OR (uploaded_by_person_id IS NULL AND length(btrim(uploader_name)) > 0)"
                );
                table.HasCheckConstraint(
                    "ck_media_item_album_owner",
                    $"album_id IS NULL OR owner_kind = '{MediaOwnerKind.Gallery}'"
                );
                table.HasCheckConstraint(
                    "ck_media_item_placed",
                    "(album_id IS NULL) = (placed_at IS NULL)"
                );
                table.HasCheckConstraint(
                    "ck_media_item_binned",
                    "binned_at IS NULL OR album_id IS NOT NULL"
                );
                table.HasCheckConstraint(
                    "ck_media_item_selection",
                    $"""
                    selection_position IS NULL
                    OR (selection_position > 0 AND album_id IS NOT NULL AND binned_at IS NULL AND kind = '{MediaKind.Photo}')
                    """
                );
                table.HasCheckConstraint(
                    "ck_media_item_caption",
                    "caption IS NULL OR selection_position IS NOT NULL"
                );
            }
        );
        builder.HasKey(item => item.Id);

        builder.Property(item => item.OwnerKind).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(item => item.Kind).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(item => item.State).HasConversion<string>().HasMaxLength(EnumLength);
        builder
            .Property(item => item.OwnerClothingPhotoSide)
            .HasConversion<string>()
            .HasMaxLength(EnumLength);
        builder
            .Property(item => item.OriginalFileName)
            .HasMaxLength(MediaItem.OriginalFileNameLength)
            .IsRequired();
        builder
            .Property(item => item.ContentType)
            .HasMaxLength(MediaItem.ContentTypeLength)
            .IsRequired();
        builder.Property(item => item.Camera).HasMaxLength(MediaItem.CameraLength);
        builder.Property(item => item.FailureReason).HasMaxLength(MediaItem.FailureReasonLength);
        builder.OwnsOne(item => item.Crop);
        builder.OwnsOne(item => item.Audio);

        builder
            .HasOne(item => item.OwnerPerson)
            .WithMany()
            .HasForeignKey(item => item.OwnerPersonId)
            .HasConstraintName("fk_media_item_person_owner_person_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerGroup)
            .WithMany()
            .HasForeignKey(item => item.OwnerGroupId)
            .HasConstraintName("fk_media_item_group_owner_group_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerNewsPost)
            .WithMany()
            .HasForeignKey(item => item.OwnerNewsPostId)
            .HasConstraintName("fk_media_item_news_post_owner_news_post_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerEvent)
            .WithMany()
            .HasForeignKey(item => item.OwnerEventId)
            .HasConstraintName("fk_media_item_event_owner_event_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerAct)
            .WithMany()
            .HasForeignKey(item => item.OwnerActId)
            .HasConstraintName("fk_media_item_act_owner_act_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerSession)
            .WithMany()
            .HasForeignKey(item => item.OwnerSessionId)
            .HasConstraintName("fk_media_item_session_owner_session_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.UploadedBy)
            .WithMany()
            .HasForeignKey(item => item.UploadedByPersonId)
            .HasConstraintName("fk_media_item_person_uploaded_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasOne(item => item.OwnerUploadLink)
            .WithMany(link => link.InboxItems)
            .HasForeignKey(item => item.OwnerUploadLinkId)
            .HasConstraintName("fk_media_item_upload_link_owner_upload_link_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerIntake)
            .WithMany()
            .HasForeignKey(item => item.OwnerIntakeId)
            .HasConstraintName("fk_media_item_intake_owner_intake_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerClothingArticle)
            .WithMany()
            .HasForeignKey(item => item.OwnerClothingArticleId)
            .HasConstraintName("fk_media_item_clothing_article_owner_clothing_article_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(item => item.OwnerPrintLogo)
            .WithMany()
            .HasForeignKey(item => item.OwnerPrintLogoId)
            .HasConstraintName("fk_media_item_print_logo_owner_print_logo_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder.Property(item => item.UploaderName).HasMaxLength(MediaItem.UploaderNameLength);

        builder.Property(item => item.Caption).HasMaxLength(MediaItem.CaptionLength);
        builder
            .HasOne(item => item.Album)
            .WithMany(album => album.Items)
            .HasForeignKey(item => item.AlbumId)
            .HasConstraintName("fk_media_item_album_album_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(item => item.StorageKey).IsUnique();
        builder.HasIndex(item => item.AlbumId);
        builder
            .HasIndex(item => new { item.AlbumId, item.SelectionPosition })
            .HasDatabaseName("ix_media_item_album_selection")
            .HasFilter("selection_position IS NOT NULL");
        builder.HasIndex(item => item.PlacedAt);
        builder.HasIndex(item => item.OwnerPersonId);
        builder.HasIndex(item => item.OwnerGroupId);
        builder.HasIndex(item => item.OwnerNewsPostId);
        builder.HasIndex(item => item.OwnerEventId);
        builder.HasIndex(item => item.OwnerActId);
        builder.HasIndex(item => item.OwnerSessionId);
        builder.HasIndex(item => item.OwnerUploadLinkId);
        builder.HasIndex(item => item.OwnerIntakeId).HasFilter("owner_intake_id IS NOT NULL");
        builder
            .HasIndex(item => item.OwnerClothingArticleId)
            .HasFilter("owner_clothing_article_id IS NOT NULL");
        builder
            .HasIndex(item => item.OwnerPrintLogoId)
            .HasFilter("owner_print_logo_id IS NOT NULL");
        builder.HasIndex(item => item.UploadedByPersonId);

        builder.Property(item => item.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(item => item.UpdatedAt).HasDefaultValueSql("now()");
    }

    private static string NamesOf<TEnum>()
        where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
