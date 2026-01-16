package io.swcode.urbo.cms.application.event.dto

import io.swcode.urbo.cms.application.news.dto.ImagePushRequest
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.cms.domain.model.event.Event
import io.swcode.urbo.cms.domain.model.event.EventContactPoint
import io.swcode.urbo.cms.domain.model.event.EventLocation
import io.swcode.urbo.cms.domain.model.event.EventOccurrence
import io.swcode.urbo.cms.domain.model.event.EventOffer
import io.swcode.urbo.cms.domain.model.event.EventStatus
import io.swcode.urbo.common.shared.GeoCoordinates
import java.time.Instant
import java.util.UUID

data class EventPushIntegrationRequest(
    val title: String,
    val subTitle: String? = null,
    val description: String? = null,
    val image: ImagePushRequest? = null,
    val location: LocationPushRequest,
    val contactPoint: ContactPointPushRequest? = null,
    val offer: OfferPushRequest? = null,
    val sourceCategories: List<String> = emptyList(),
    val occurrences: List<OccurrencePushRequest> = emptyList(),
    val apiSource: String,
) {
    fun toDomain(): Event {
        val event = Event.create(
            title = title,
            subTitle = subTitle,
            description = description,
            image = image?.toDomain(),
            location = location.toDomain(),
            contactPoint = contactPoint?.toDomain(),
            offer = offer?.toDomain(),
            sourceCategories = sourceCategories
                .map { name ->
                    SourceCategory(
                        name = name,
                        type = CategoryType.EVENTS,
                        apiSource = apiSource
                    )
                }
                .toMutableList(),
            occurrences = mutableListOf(),
            apiSource = apiSource,
        )

        event.occurrences.addAll(
            occurrences.map { it.toDomain(event) }
        )

        return event
    }
}

data class LocationPushRequest(
    val locationName: String? = null,
    val streetAddress: String? = null,
    val postalCode: String? = null,
    val city: String? = null,
    val coordinates: CoordinatesPushRequest? = null
) {
    fun toDomain(): EventLocation = EventLocation(
        locationName = locationName,
        streetAddress = streetAddress,
        postalCode = postalCode,
        city = city,
        coordinates = coordinates?.toDomain()
    )
}

data class CoordinatesPushRequest(
    val latitude: Double,
    val longitude: Double
) {
    fun toDomain(): GeoCoordinates = GeoCoordinates(
        latitude = latitude,
        longitude = longitude
    )
}

data class ContactPointPushRequest(
    val name: String? = null,
    val telephone: String? = null,
    val email: String? = null
) {
    fun toDomain(): EventContactPoint = EventContactPoint(
        name = name,
        telephone = telephone,
        email = email
    )
}

data class OfferPushRequest(
    val url: String? = null,
    val price: String? = null,
    val availability: String? = null,
    val description: String? = null
) {
    fun toDomain(): EventOffer = EventOffer(
        url = url,
        price = price,
        availability = availability,
        description = description
    )
}

data class OccurrencePushRequest(
    val externalId: String,
    val status: EventStatus = EventStatus.SCHEDULED,
    val startAt: Instant,
    val endAt: Instant,
    val source: String
) {
    fun toDomain(parentEvent: Event): EventOccurrence {
        val occurrence = EventOccurrence(
            id = UUID.randomUUID(),
            visible = true,
            event = parentEvent,
            externalId = externalId,
            dateCreated = Instant.now(),
            status = status,
            startAt = startAt,
            endAt = endAt,
            source = source
        )
        return occurrence
    }
}
