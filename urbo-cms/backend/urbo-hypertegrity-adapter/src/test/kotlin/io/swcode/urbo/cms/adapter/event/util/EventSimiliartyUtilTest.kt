package io.swcode.urbo.cms.adapter.event.util

import de.hypertegrity.orion.dto.AddressOrionDto
import de.hypertegrity.orion.dto.ContactPointOrionDto
import de.hypertegrity.orion.dto.EventImageOrionDto
import de.hypertegrity.orion.dto.EventOrionDto
import de.hypertegrity.orion.dto.LocationOrionDto
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class EventSimilarityUtilTest {

    @Test
    fun `should group highly similar events`() {
        val e1 = createEventOrionDto("1", "Concert Night", "A summer concert featuring local bands.", 0, "Berlin")
        val e2 = createEventOrionDto("2", "Concert Night", "A summer concert featuring local bands.", 3, "Berlin")

        EventSimilarityUtil.areSimilar(e1, e2) shouldBe true
    }

    @Test
    fun `should not group events with different descriptions`() {
        val e1 = createEventOrionDto("1", "Concert Night", "Outdoor jazz concert.", 0, "Paris")
        val e2 = createEventOrionDto("2", "Concert Night", "Classical chamber music.", 0, "Paris")

        EventSimilarityUtil.areSimilar(e1, e2) shouldBe false
    }

    @Test
    fun `should group duplicates that belong to different super events`() {
        val e1 =
            createEventOrionDto("dup1", "Duplicate Event", "Same description", 0, "Paris").copy(superEvent = "SuperA")
        val e2 =
            createEventOrionDto("dup2", "Duplicate Event", "Same description", 0, "Paris").copy(superEvent = "SuperB")

        EventSimilarityUtil.areSimilar(e1, e2) shouldBe true
    }

    @Test
    fun `should group events if title similarity above threshold`() {
        val e1 = createEventOrionDto("1", "Concert Night", "Some description", 0, "Berlin")
        val e2 = createEventOrionDto("2", "Concert Night!", "Some description", 0, "Berlin")

        EventSimilarityUtil.areSimilar(e1, e2) shouldBe true
    }

    @Test
    fun `should not group events if title similarity below threshold`() {
        val e1 = createEventOrionDto("1", "Concert Night", "Description", 0, "Berlin")
        val e2 = createEventOrionDto("2", "Rock Festival", "Description", 0, "Berlin")

        EventSimilarityUtil.areSimilar(e1, e2) shouldBe false
    }

    @Test
    fun `should not group events if description similarity below threshold`() {
        val e1 = createEventOrionDto("1", "Concert Night", "A fun concert with jazz", 0, "Berlin")
        val e2 = createEventOrionDto("2", "Concert Night", "Outdoor classical music performance", 0, "Berlin")

        EventSimilarityUtil.areSimilar(e1, e2) shouldBe false
    }

    @Test
    fun `should group events if description similarity above threshold`() {
        val e1 = createEventOrionDto("1", "Concert Night", "A summer concert featuring local bands.", 0, "Berlin")
        val e2 = createEventOrionDto("2", "Concert Night", "A summer concert featuring local bands!", 0, "Berlin")

        EventSimilarityUtil.areSimilar(e1, e2) shouldBe true
    }

    @Test
    fun `should not group events with different organizers`() {
        val base1 = createEventOrionDto(
            id = "org-1",
            name = "Concert Night",
            description = "A summer concert featuring local bands.",
            startOffsetMin = 0,
            area = "Berlin"
        ).copy(
            contactPoint = ContactPointOrionDto(
                name = "Stadt Soest",
                telephone = null,
                email = null
            )
        )

        val base2 = createEventOrionDto(
            id = "org-2",
            name = "Concert Night",
            description = "A summer concert featuring local bands.",
            startOffsetMin = 0,
            area = "Berlin"
        ).copy(
            contactPoint = ContactPointOrionDto(
                name = "Stadtverwaltung Soest",
                telephone = null,
                email = null
            )
        )

        EventSimilarityUtil.areSimilar(base1, base2) shouldBe false
    }

    @Test
    fun `should group events with same organizer ignoring case`() {
        val a = createEventOrionDto(
            id = "org-3",
            name = "Concert Night",
            description = "A summer concert featuring local bands.",
            startOffsetMin = 0,
            area = "Berlin"
        ).copy(
            contactPoint = ContactPointOrionDto(
                name = "Stadt Soest",
                telephone = null,
                email = null
            )
        )

        val b = createEventOrionDto(
            id = "org-4",
            name = "Concert Night",
            description = "A summer concert featuring local bands.",
            startOffsetMin = 0,
            area = "Berlin"
        ).copy(
            contactPoint = ContactPointOrionDto(
                name = "stadt soest",
                telephone = null,
                email = null
            )
        )

        EventSimilarityUtil.areSimilar(a, b) shouldBe true
    }

    private fun createEventOrionDto(
        id: String,
        name: String,
        description: String?,
        startOffsetMin: Long,
        area: String?
    ): EventOrionDto = EventOrionDto(
        id = id,
        areaServed = area,
        superEvent = null,
        subEvent = emptyList(),
        name = name,
        alternateName = null,
        deleted = false,
        description = description,
        source = "test",
        location = LocationOrionDto(coordinates = listOf(52.0, 13.0)),
        address = AddressOrionDto(
            streetAddress = "Test Street",
            addressLocality = "Test City",
            addressRegion = null,
            postalCode = "12345"
        ),
        category = emptyList(),
        eventStatus = "SCHEDULED",
        startDate = Instant.parse("2025-05-05T10:00:00Z").plusSeconds(startOffsetMin * 60),
        endDate = Instant.parse("2025-05-05T11:00:00Z").plusSeconds(startOffsetMin * 60),
        contactPoint = ContactPointOrionDto(telephone = null, email = null),
        image = EventImageOrionDto(null, null, null),
        offers = null,
        dateCreated = Instant.now(),
        dateModified = null,
        sourceApi = "test"
    )
}
