package io.swcode.urbo.cms.domain.model.poi

import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.shouldBe
import io.swcode.urbo.cms.domain.event.image.EntityType
import io.swcode.urbo.cms.domain.event.image.ImageSourceChangedEvent
import io.swcode.urbo.cms.domain.model.shared.Address
import io.swcode.urbo.cms.domain.model.shared.ContactPoint
import io.swcode.urbo.cms.domain.model.shared.Image
import io.swcode.urbo.cms.testutil.getDomainEvents
import io.swcode.urbo.common.shared.GeoCoordinates
import org.junit.jupiter.api.Test
import java.time.Instant
import java.util.UUID

class PoiTest {

    @Test
    fun `should register ImageSourceChangedEvent when Poi is created with image`() {
        // Given
        val image = Image("source")

        // When
        val poi = Poi.create(
            externalId = "externalId",
            name = "name",
            contactPoint = ContactPoint("123456", "email", "contact"),
            address = Address("street", "postalCode", "city"),
            coordinates = GeoCoordinates(1.0, 2.0),
            dateModified = Instant.now(),
            url = "url",
            image = image
        )

        // Then
        val events = poi.getDomainEvents()
        events shouldHaveSize 1

        val event = events.first() as ImageSourceChangedEvent
        event.id shouldBe poi.id
        event.entityType shouldBe EntityType.POI
        event.image shouldBe null
        event.imageRequest shouldBe image
    }

    @Test
    fun `should not register ImageSourceChangedEvent when Poi is created without image`() {
        // When
        val poi = Poi.create(
            externalId = "externalId",
            name = "name",
            contactPoint = ContactPoint("123456", "email", "contact"),
            address = Address("street", "postalCode", "city"),
            coordinates = GeoCoordinates(1.0, 2.0),
            dateModified = Instant.now(),
            url = "url"
        )

        // Then
        val events = poi.getDomainEvents()
        events.shouldBeEmpty()
    }

    @Test
    fun `should register ImageSourceChangedEvent when Poi is updated with new image`() {
        // Given
        val originalPoi = Poi(
            id = UUID.randomUUID(),
            visible = true,
            externalId = "externalId",
            name = "name",
            contactPoint = ContactPoint("123456", "email", "contact"),
            address = Address("street", "postalCode", "city"),
            coordinates = GeoCoordinates(1.0, 2.0),
            dateModified = Instant.now(),
            url = "url",
            image = Image("original-source")
        )

        val updatedPoi = Poi(
            id = UUID.randomUUID(),
            visible = true,
            externalId = "externalId",
            name = "name",
            contactPoint = ContactPoint("123456", "email", "contact"),
            address = Address("street", "postalCode", "city"),
            coordinates = GeoCoordinates(1.0, 2.0),
            dateModified = Instant.now(),
            url = "url",
            image = Image("new-source")
        )

        // When
        originalPoi.updateFrom(updatedPoi)

        // Then
        val events = originalPoi.getDomainEvents()
        events shouldHaveSize 1

        val event = events.first() as ImageSourceChangedEvent
        event.id shouldBe originalPoi.id
        event.entityType shouldBe EntityType.POI
        event.image shouldBe Image("original-source")
        event.imageRequest shouldBe Image("new-source")
    }

    @Test
    fun `should not register ImageSourceChangedEvent when Poi is updated with same image`() {
        // Given
        val originalPoi = Poi(
            id = UUID.randomUUID(),
            visible = true,
            externalId = "externalId",
            name = "name",
            contactPoint = ContactPoint("123456", "email", "contact"),
            address = Address("street", "postalCode", "city"),
            coordinates = GeoCoordinates(1.0, 2.0),
            dateModified = Instant.now(),
            url = "url",
            image = Image("same-source")
        )

        val updatedPoi = Poi(
            id = UUID.randomUUID(),
            visible = true,
            externalId = "externalId",
            name = "updated-name",
            contactPoint = ContactPoint("123456", "email", "contact"),
            address = Address("street", "postalCode", "city"),
            coordinates = GeoCoordinates(1.0, 2.0),
            dateModified = Instant.now(),
            url = "url",
            image = Image("same-source")
        )

        // When
        originalPoi.updateFrom(updatedPoi)

        // Then
        val events = originalPoi.getDomainEvents()
        events.shouldBeEmpty()
    }
}
