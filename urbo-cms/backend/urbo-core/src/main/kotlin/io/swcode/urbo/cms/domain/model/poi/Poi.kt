package io.swcode.urbo.cms.domain.model.poi

import io.swcode.urbo.cms.domain.event.image.EntityType
import io.swcode.urbo.cms.domain.event.image.ImageSourceChangedEvent
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.cms.domain.model.shared.Accessibility
import io.swcode.urbo.cms.domain.model.shared.Address
import io.swcode.urbo.cms.domain.model.shared.ContactPoint
import io.swcode.urbo.cms.domain.model.shared.Image
import io.swcode.urbo.cms.domain.model.shared.ValidityPeriod
import io.swcode.urbo.cms.search.index.SearchIndexEntityListener
import io.swcode.urbo.cms.search.meili.api.SearchIndexedEntity
import io.swcode.urbo.common.shared.GeoCoordinates
import jakarta.persistence.AttributeOverride
import jakarta.persistence.AttributeOverrides
import jakarta.persistence.CascadeType
import jakarta.persistence.Column
import jakarta.persistence.Embedded
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.Entity
import jakarta.persistence.EntityListeners
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.JoinTable
import jakarta.persistence.ManyToMany
import org.hibernate.annotations.JdbcTypeCode
import org.hibernate.type.SqlTypes
import org.springframework.data.domain.AbstractAggregateRoot
import java.time.Instant
import java.util.UUID

@Entity
@EntityListeners(SearchIndexEntityListener::class)
data class Poi(
    @Id
    @Column(name = "id")
    override val id: UUID,
    override var visible: Boolean = true,
    var externalId: String,
    var name: String,

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    var type: PoiType = PoiType.NORMAL,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "telephone", column = Column(name = "contact_point_telephone")),
        AttributeOverride(name = "email", column = Column(name = "contact_point_email")),
        AttributeOverride(name = "contactPerson", column = Column(name = "contact_point_contact_person"))
    )
    var contactPoint: ContactPoint?,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "street", column = Column(name = "address_street")),
        AttributeOverride(name = "postalCode", column = Column(name = "address_postal_code")),
        AttributeOverride(name = "city", column = Column(name = "address_city"))
    )
    var address: Address?,

    @ManyToMany(cascade = [CascadeType.ALL])
    @JoinTable(
        name = "poi_source_category",
        joinColumns = [JoinColumn(name = "poi_id")],
        inverseJoinColumns = [JoinColumn(name = "source_category_id")]
    )
    var sourceCategories: List<SourceCategory> = mutableListOf(),

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "latitude", column = Column(name = "coordinates_latitude")),
        AttributeOverride(name = "longitude", column = Column(name = "coordinates_longitude"))
    )
    var coordinates: GeoCoordinates,

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "polygon", columnDefinition = "jsonb", nullable = true)
    var geoJsonGeometry: GeoJsonGeometry? = null,

    var dateModified: Instant,
    var url: String?,
    var description: String? = null,
    var copyright: String? = null,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "level", column = Column(name = "accessibility_level")),
        AttributeOverride(name = "info", column = Column(name = "accessibility_info"))
    )
    var accessibility: Accessibility = Accessibility(),

    @Embedded
    var image: Image? = null,

    @Embedded
    var validityPeriod: ValidityPeriod? = null,

    ) : AbstractAggregateRoot<Poi>(), SearchIndexedEntity {
    companion object {
        fun create(
            visible: Boolean = true,
            externalId: String,
            name: String,
            type: PoiType = PoiType.NORMAL,
            contactPoint: ContactPoint,
            address: Address?,
            coordinates: GeoCoordinates,
            geoJsonGeometry: GeoJsonGeometry? = null,
            dateModified: Instant,
            url: String?,
            description: String? = null,
            copyright: String? = null,
            accessibility: Accessibility = Accessibility(),
            image: Image? = null,
            sourceCategories: List<SourceCategory> = mutableListOf(),
            validityPeriod: ValidityPeriod? = null,
        ): Poi {
            return Poi(
                id = UUID.randomUUID(),
                visible = visible,
                externalId = externalId,
                name = name,
                type = type,
                contactPoint = contactPoint,
                address = address,
                sourceCategories = sourceCategories,
                coordinates = coordinates,
                geoJsonGeometry = geoJsonGeometry,
                dateModified = dateModified,
                url = url,
                description = description,
                copyright = copyright,
                accessibility = accessibility,
                image = image,
                validityPeriod = validityPeriod
            ).also { poi ->
                image?.also {
                    poi.registerEvent(ImageSourceChangedEvent(poi.id, EntityType.POI, null, poi.image))
                }
            }
        }
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as Poi

        return id == other.id
    }

    override fun hashCode(): Int {
        return id.hashCode()
    }

    fun updateFrom(poi: Poi): Poi {
        this.name = poi.name
        this.type = poi.type
        this.address = poi.address
        this.sourceCategories = poi.sourceCategories
        this.contactPoint = poi.contactPoint
        this.coordinates = poi.coordinates
        this.dateModified = poi.dateModified
        this.url = poi.url
        this.description = poi.description
        this.copyright = poi.copyright
        this.accessibility = poi.accessibility
        this.validityPeriod = poi.validityPeriod

        if (this.image?.hasSourceChanged(poi.image) == true) {
            registerEvent(
                ImageSourceChangedEvent(
                    id,
                    EntityType.POI,
                    image = this.image,
                    imageRequest = poi.image
                )
            )
        }

        return this
    }
}
