package io.swcode.urbo.stele.domain.steleconfiguration

import io.swcode.urbo.stele.domain.slidefolder.SlideFolder
import jakarta.persistence.*
import java.util.*

@Entity
@Table(name = "stele_screensaver_slide")
class ScreenSaverSlide(
    @Id
    val id: UUID,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "url", column = Column(name = "media_file_url", length = 2048, nullable = false)),
        AttributeOverride(name = "type", column = Column(name = "media_file_type", length = 50, nullable = false)),
        AttributeOverride(
            name = "filename",
            column = Column(name = "media_file_filename", length = 255, nullable = false)
        )
    )
    var mediaFile: Media,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "folder_id", nullable = false)
    var folder: SlideFolder,

    @Column(name = "sort_index", nullable = false)
    var sortIndex: Int = 0
) {
    override fun equals(other: Any?) = this === other || (other is ScreenSaverSlide && id == other.id)
    override fun hashCode(): Int = id.hashCode()
}

@Embeddable
class Media(
    var url: String,
    var type: String,
    var filename: String
)
