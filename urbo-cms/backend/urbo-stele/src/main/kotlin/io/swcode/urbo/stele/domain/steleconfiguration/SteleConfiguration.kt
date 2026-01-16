package io.swcode.urbo.stele.domain.steleconfiguration

import io.swcode.urbo.cms.search.index.SearchIndexEntityListener
import io.swcode.urbo.cms.search.meili.api.SearchIndexedEntity
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.stele.domain.Widget
import jakarta.persistence.AttributeOverride
import jakarta.persistence.AttributeOverrides
import jakarta.persistence.CascadeType
import jakarta.persistence.CollectionTable
import jakarta.persistence.Column
import jakarta.persistence.ElementCollection
import jakarta.persistence.Embeddable
import jakarta.persistence.Embedded
import jakarta.persistence.Entity
import jakarta.persistence.EntityListeners
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.FetchType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OneToMany
import jakarta.persistence.OneToOne
import jakarta.persistence.OrderColumn
import jakarta.persistence.Table
import java.util.UUID

@Entity
@Table(name = "stele_configuration")
@EntityListeners(SearchIndexEntityListener::class)
class SteleConfiguration(
    @Id
    override val id: UUID = UUID.randomUUID(),

    var name: String = "",

    @Enumerated(EnumType.STRING)
    @Column(name = "display_orientation", nullable = false, length = 20)
    var displayOrientation: DisplayOrientation = DisplayOrientation.PORTRAIT,

    @Embedded
    @AttributeOverrides(
        value = [
            AttributeOverride(name = "enabled", column = Column(name = "ticker_enabled")),
            AttributeOverride(name = "filter", column = Column(name = "ticker_filter"))
        ]
    )
    var ticker: TickerConfiguration = TickerConfiguration(),

    @Embedded
    var appearance: Appearance = Appearance(),

    @OneToOne(fetch = FetchType.LAZY, cascade = [CascadeType.ALL])
    @JoinColumn(name = "screensaver_id", unique = true)
    var screensaver: Screensaver = Screensaver(),

    @OneToMany(
        cascade = [CascadeType.ALL],
        orphanRemoval = true,
    )
    @JoinColumn(name = "stele_configuration_id", nullable = false)
    var widgets: MutableList<Widget> = mutableListOf(),

    @OneToMany(
        cascade = [CascadeType.ALL],
        orphanRemoval = true
    )
    @JoinColumn(name = "stele_configuration_id", nullable = false)
    @OrderColumn(name = "position")
    var contentPages: MutableList<ContentPage> = mutableListOf(),
) : SearchIndexedEntity {

    override val visible: Boolean = true

    fun updateFrom(updated: SteleConfiguration) {
        name = updated.name
        displayOrientation = updated.displayOrientation
        ticker = updated.ticker
        appearance = updated.appearance

        screensaver.slideDuration = updated.screensaver.slideDuration
        screensaver.replaceFolderSelections(updated.screensaver.folderSelections)

        widgets.apply {
            clear()
            addAll(updated.widgets)
        }

        contentPages.apply {
            clear()
            addAll(updated.contentPages)
        }
    }
}

@Embeddable
data class Appearance(
    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "url", column = Column(name = "logo_top_right_url", length = 2048)),
        AttributeOverride(name = "type", column = Column(name = "logo_top_right_type", length = 50)),
        AttributeOverride(name = "filename", column = Column(name = "logo_top_right_filename", length = 255))
    )
    var logoTopRight: Media? = null,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "url", column = Column(name = "background_url", length = 2048)),
        AttributeOverride(name = "type", column = Column(name = "background_type", length = 50)),
        AttributeOverride(name = "filename", column = Column(name = "background_filename", length = 255))
    )
    var backgroundImage: Media? = null,

    @ElementCollection
    @CollectionTable(
        name = "stele_appearance_sponsor_logo",
        joinColumns = [JoinColumn(name = "stele_configuration_id", nullable = false)]
    )
    @AttributeOverrides(
        AttributeOverride(name = "url", column = Column(name = "media_url", length = 2048, nullable = false)),
        AttributeOverride(name = "type", column = Column(name = "media_type", length = 50, nullable = false)),
        AttributeOverride(name = "filename", column = Column(name = "media_filename", length = 255, nullable = false))
    )
    @OrderColumn(name = "position")
    var sponsorLogos: MutableList<Media> = mutableListOf()
)


@Embeddable
data class LocalizedPageContent(

    @Enumerated(EnumType.STRING)
    @Column(name = "language", nullable = false, length = 5)
    val language: Language,

    @Column(name = "title", nullable = false)
    val title: String,

    @Column(name = "content_html", nullable = false, columnDefinition = "TEXT")
    val contentHtml: String,
)

enum class ContentPageType {
    HELP,
    INFO,
}

enum class DisplayOrientation {
    PORTRAIT,
    LANDSCAPE
}

@Entity
@Table(name = "content_page")
class ContentPage(

    @Id
    val id: UUID = UUID.randomUUID(),

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 50)
    var type: ContentPageType,

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "content_page_i18n",
        joinColumns = [JoinColumn(name = "content_page_id", nullable = false)]
    )
    @OrderColumn(name = "position")
    var translations: MutableList<LocalizedPageContent> = mutableListOf(),
)


