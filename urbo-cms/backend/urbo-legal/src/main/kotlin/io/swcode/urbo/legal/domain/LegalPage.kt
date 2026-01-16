package io.swcode.urbo.legal.domain

import io.swcode.urbo.common.shared.Language
import jakarta.persistence.CollectionTable
import jakarta.persistence.Column
import jakarta.persistence.ElementCollection
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.FetchType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OrderColumn
import jakarta.persistence.Table
import java.util.UUID

enum class LegalPageType {
    IMPRINT,
    PRIVACY_POLICY,
    ACCESSIBILITY,
}

@jakarta.persistence.Embeddable
data class LocalizedLegalContent(
    @Enumerated(EnumType.STRING)
    @Column(name = "language", nullable = false, length = 5)
    val language: Language,

    @Column(name = "title", nullable = false)
    val title: String,

    @Column(name = "content_html", nullable = false, columnDefinition = "TEXT")
    val contentHtml: String,
)

@Entity
@Table(name = "legal_page")
class LegalPage(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 50)
    var type: LegalPageType,

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "legal_page_i18n",
        joinColumns = [JoinColumn(name = "legal_page_id", nullable = false)]
    )
    @OrderColumn(name = "position")
    var translations: MutableList<LocalizedLegalContent> = mutableListOf(),
)