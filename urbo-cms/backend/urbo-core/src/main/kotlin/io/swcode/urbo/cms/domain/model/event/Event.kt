package io.swcode.urbo.cms.domain.model.event

import io.swcode.urbo.cms.domain.event.image.EntityType
import io.swcode.urbo.cms.domain.event.image.ImageSourceChangedEvent
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.cms.domain.model.shared.Image
import io.swcode.urbo.cms.search.index.SearchIndexEntityListener
import io.swcode.urbo.cms.search.meili.api.SearchIndexedEntity
import io.swcode.urbo.common.shared.GeoCoordinates
import jakarta.persistence.*
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.domain.AbstractAggregateRoot
import java.time.Instant
import java.util.*

@Entity
class Event(
    @Id val id: UUID,

    var title: String,

    var subTitle: String?,

    var description: String?,

    var apiSource: String,

    @Embedded
    var image: Image? = null,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "locationName", column = Column(name = "location_location_name")),
        AttributeOverride(name = "streetAddress", column = Column(name = "location_street_address")),
        AttributeOverride(name = "postalCode", column = Column(name = "location_postal_code")),
        AttributeOverride(name = "city", column = Column(name = "location_city")),
        AttributeOverride(name = "coordinates.latitude", column = Column(name = "location_coordinates_latitude")),
        AttributeOverride(name = "coordinates.longitude", column = Column(name = "location_coordinates_longitude"))
    )
    var location: EventLocation,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "name", column = Column(name = "contact_point_name")),
        AttributeOverride(name = "telephone", column = Column(name = "contact_point_telephone")),
        AttributeOverride(name = "email", column = Column(name = "contact_point_email"))
    )
    var contactPoint: EventContactPoint?,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "url", column = Column(name = "offer_url")),
        AttributeOverride(name = "price", column = Column(name = "offer_price")),
        AttributeOverride(name = "availability", column = Column(name = "offer_availability")),
        AttributeOverride(name = "description", column = Column(name = "offer_description"))
    )
    var offer: EventOffer? = null,

    @ManyToMany(cascade = [CascadeType.PERSIST, CascadeType.REFRESH, CascadeType.DETACH, CascadeType.MERGE])
    @JoinTable(
        name = "event_source_category",
        joinColumns = [ JoinColumn(name = "event_id") ],
        inverseJoinColumns = [ JoinColumn(name = "source_category_id") ]
    )
    @SQLRestriction(value = "type='EVENTS'")
    var sourceCategories: MutableList<SourceCategory> = mutableListOf(),

    @OneToMany(mappedBy = "event", cascade = [CascadeType.ALL], orphanRemoval = true)
    @OrderBy("startAt ASC, endAt ASC")
    var occurrences: MutableList<EventOccurrence> = mutableListOf()

) : AbstractAggregateRoot<Event>() {

    companion object {
        fun create(
            title: String,
            subTitle: String?,
            description: String?,
            image: Image? = null,
            location: EventLocation,
            contactPoint: EventContactPoint?,
            offer: EventOffer? = null,
            sourceCategories: MutableList<SourceCategory> = mutableListOf(),
            occurrences: MutableList<EventOccurrence> = mutableListOf(),
            apiSource: String = "EVENTS"
        ): Event {
            return Event(
                id = UUID.randomUUID(),
                title = title,
                subTitle = subTitle,
                description = description,
                image = image,
                location = location,
                contactPoint = contactPoint,
                offer = offer,
                sourceCategories = sourceCategories,
                occurrences = occurrences,
                apiSource = apiSource,
            ).also {
                it.registerEvent(ImageSourceChangedEvent(it.id, EntityType.EVENT, null, image))
            }
        }
    }

    fun updateFrom(other: Event): Event {
        this.title = other.title
        this.description = other.description
        this.location = other.location
        this.contactPoint = other.contactPoint
        this.offer = other.offer
        this.subTitle = other.subTitle
        this.sourceCategories = other.sourceCategories.toMutableList()
        this.apiSource = other.apiSource

        updateOccurrences(other.occurrences)

        if (image?.hasSourceChanged(other.image) == true) {
            registerEvent(
                ImageSourceChangedEvent(
                    id = id,
                    EntityType.EVENT,
                    image = image,
                    imageRequest = other.image
                )
            )
        }

        return this
    }

    fun removeOccurrence(externalId: String) {
        occurrences.removeIf { it.externalId == externalId }
    }

    private fun updateOccurrences(other: List<EventOccurrence>) {
        val existingOccurrences = this.occurrences.associateBy { it.externalId }
        val newOccurrences = other.associateBy { it.externalId }

        this.occurrences.removeAll { it.externalId !in newOccurrences }

        newOccurrences.values.forEach { newOccurrence ->
            val existingOccurrence = existingOccurrences[newOccurrence.externalId]
            if (existingOccurrence != null) {
                existingOccurrence.updateFrom(newOccurrence)
            } else {
                newOccurrence.event = this
                this.occurrences.add(newOccurrence)
            }
        }
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as Event

        return id == other.id
    }

    override fun hashCode(): Int {
        return id.hashCode()
    }

    override fun toString(): String {
        return "Event(id=$id, title='$title')"
    }
}

@Entity
@EntityListeners(SearchIndexEntityListener::class)
class EventOccurrence(
    @Id override val id: UUID,

    override var visible: Boolean = true,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    var event: Event,

    val externalId: String,

    val dateCreated: Instant,

    @Enumerated(EnumType.STRING)
    var status: EventStatus,

    var startAt: Instant,

    var endAt: Instant,

    var source: String,
) : SearchIndexedEntity {
    fun createCopy(id: UUID, visible: Boolean): EventOccurrence {
        return EventOccurrence(
            id,
            visible,
            event,
            externalId,
            dateCreated,
            status,
            startAt,
            endAt,
            source
        )
    }

    fun updateFrom(other: EventOccurrence) {
        this.status = other.status
        this.startAt = other.startAt
        this.endAt = other.endAt
        this.source = other.source
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as EventOccurrence

        return id == other.id
    }

    override fun hashCode(): Int {
        return id.hashCode()
    }

    override fun toString(): String {
        return "EventOccurrence(id=$id, externalId='$externalId', status=$status, startAt=$startAt, endAt=$endAt, source='$source', dateCreated=$dateCreated)"
    }
}

@Embeddable
data class EventLocation(
    val locationName: String?,
    var streetAddress: String?,
    var postalCode: String?,
    var city: String?,
    @Embedded var coordinates: GeoCoordinates? = null,
)

@Embeddable
data class EventContactPoint(
    var name: String?,
    var telephone: String?,
    var email: String?
)

@Embeddable
data class EventOffer(
    var url: String? = null,
    var price: String? = null,
    var availability: String? = null,
    var description: String? = null
)

enum class EventStatus {
    SCHEDULED, MOVED_ONLINE, RESCHEDULED, CANCELLED, POSTPONED
}
