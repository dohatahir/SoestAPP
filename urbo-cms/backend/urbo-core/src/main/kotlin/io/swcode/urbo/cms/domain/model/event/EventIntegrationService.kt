package io.swcode.urbo.cms.domain.model.event

import io.swcode.urbo.cms.domain.model.category.CategoryService
import io.swcode.urbo.cms.domain.model.category.CategoryType
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
open class EventIntegrationService(
    private val eventService: EventService,
    private val categoryService: CategoryService
) {

    @Transactional
    open fun save(event: Event): Event {
        val cats = categoryService.findOrCreateSourceCategories(
            event.sourceCategories,
            CategoryType.EVENTS,
        )
        event.sourceCategories = cats.toMutableList()

        return eventService.save(event)
    }
}
