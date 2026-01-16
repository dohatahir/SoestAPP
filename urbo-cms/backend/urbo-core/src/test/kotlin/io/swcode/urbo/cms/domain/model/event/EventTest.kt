package io.swcode.urbo.cms.domain.model.event

import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.shouldBe
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.cms.domain.model.category.CategoryType
import org.junit.jupiter.api.Test
import testUtil.createEventEntity
import java.util.UUID

class EventTest {

    @Test
    fun `should update Event`() {
        val initialEvent = createEventEntity()

        val updateEvent = createEventEntity().apply {
            title = "Event2"
            occurrences = initialEvent.occurrences
            sourceCategories = mutableListOf(SourceCategory(UUID.randomUUID(), "Category2", CategoryType.EVENTS, ""))
        }

        val updatedEvent = initialEvent.updateFrom(updateEvent)

        updatedEvent.title shouldBe "Event2"
        updatedEvent.sourceCategories shouldHaveSize 1
        updatedEvent.sourceCategories[0].name shouldBe "Category2"
    }
}
