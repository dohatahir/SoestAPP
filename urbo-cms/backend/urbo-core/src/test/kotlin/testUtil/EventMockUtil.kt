package testUtil

import io.swcode.urbo.cms.domain.model.event.*
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.shared.Image
import java.time.*
import java.util.*

fun createEventEntity(
    sourceCategory: SourceCategory = SourceCategory(
        UUID.randomUUID(),
        UUID.randomUUID().toString(),
        CategoryType.EVENTS,
        ""
    )
): Event {

    val event = Event.create(
        title = "title",
        subTitle = "subTitle",
        description = "description",
        image = Image("source"),
        location = EventLocation(
            locationName = "name",
            streetAddress = "address",
            city = "city",
            postalCode = "postalCode"
        ),
        contactPoint = EventContactPoint(telephone = "telephone", email = "email", name = "name"),
        offer = EventOffer(price = "price", availability = "availability", url = "url", description = "description"),
        sourceCategories = mutableListOf(sourceCategory),
        occurrences = mutableListOf()
    )

    val occurrence = createEventOccurrence(event)

    event.occurrences.add(occurrence)

    return event
}

fun createEventOccurrence(event: Event, externalId: String = "external-id"): EventOccurrence {
    return EventOccurrence(
        id = UUID.randomUUID(),
        event = event,
        externalId = externalId,
        dateCreated = Instant.now(),
        status = EventStatus.SCHEDULED,
        startAt = ZonedDateTime.of(LocalDate.now().plusDays(2), LocalTime.of(1, 0, 0), ZoneId.systemDefault())
            .toInstant(),
        endAt = ZonedDateTime.of(LocalDate.now().plusDays(3), LocalTime.of(2, 0, 0), ZoneId.systemDefault())
            .toInstant(),
        source = "source"
    )
}
