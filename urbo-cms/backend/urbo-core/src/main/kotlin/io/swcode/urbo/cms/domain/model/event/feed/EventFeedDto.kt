package io.swcode.urbo.cms.domain.model.event.feed

import io.swcode.urbo.cms.application.event.response.EventLocationDto
import io.swcode.urbo.cms.domain.model.event.EventOccurrence
import io.swcode.urbo.cms.domain.model.event.EventOffer
import io.swcode.urbo.cms.domain.model.event.EventStatus
import io.swcode.urbo.cms.domain.model.shared.Image
import io.swcode.urbo.cms.search.meili.api.SearchIndexedDto
import java.time.Instant
import java.util.*

data class EventFeedDto(
    val id: UUID,
    val eventOccurrenceId: UUID,
    val title: String,
    val status: EventStatus,
    val startAt: Instant,
    val startAtUnix: Long,
    val endAt: Instant,
    val endAtUnix: Long,
    val dateCreated: Instant,
    val image: Image?,
    val location: EventLocationDto,
    val subTitle: String?,
    val description: String?,
    val categoryIds: List<UUID> = listOf(),
    val offer: EventOffer? = null,
    val apiSource: String
) : SearchIndexedDto {
    companion object {
        fun fromDomain(entity: EventOccurrence): EventFeedDto {
            val event = entity.event
            if (event == null) {
                throw IllegalStateException("EventOccurrence ${entity.id} has null event relationship")
            }
            
            // Safely extract category IDs, handling Hibernate proxy issues
            val categoryIds = try {
                val sourceCategories = event.sourceCategories
                if (sourceCategories == null || sourceCategories.isEmpty()) {
                    emptyList<UUID>()
                } else {
                    // Force initialization by accessing size first, then iterate
                    val size = sourceCategories.size
                    if (size == 0) {
                        emptyList<UUID>()
                    } else {
                        // Build list manually to avoid Hibernate proxy issues
                        val ids = mutableListOf<UUID>()
                        for (sc in sourceCategories) {
                            try {
                                val category = sc.category
                                if (category != null) {
                                    val categoryId = category.id
                                    if (categoryId != null) {
                                        ids.add(categoryId)
                                    }
                                }
                            } catch (e: Exception) {
                                // Skip this category if there's an error accessing it
                                continue
                            }
                        }
                        ids
                    }
                }
            } catch (e: Exception) {
                // If sourceCategories is a Hibernate proxy that can't be initialized, return empty list
                emptyList<UUID>()
            }
            
            return EventFeedDto(
                event.id,
                entity.id,
                event.title,
                entity.status,
                entity.startAt,
                entity.startAt.epochSecond,
                entity.endAt,
                entity.endAt.epochSecond,
                entity.dateCreated,
                event.image,
                EventLocationDto.fromEntity(event.location),
                event.subTitle,
                event.description,
                categoryIds,
                event.offer,
                event.apiSource
            )
        }
    }
}
