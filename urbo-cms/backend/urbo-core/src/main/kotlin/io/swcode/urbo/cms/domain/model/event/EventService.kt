package io.swcode.urbo.cms.domain.model.event

import io.swcode.urbo.cms.application.event.response.EventResponseDto
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import jakarta.persistence.EntityManager
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.domain.Specification
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
open class EventService(private val eventRepository: EventRepository, private val entityManager: EntityManager) {

    @Transactional(readOnly = true)
    open fun getEvents(
        pageable: Pageable,
        categoryIds: List<UUID>,
        exclude: List<UUID>,
        status: String,
        searchKeyword: String,
    ): Page<EventResponseDto> {
        val specification = Specification
            .allOf(
                EventSpecification.byCategoryIds(categoryIds),
                EventSpecification.excludeEventIds(exclude),
                EventSpecification.byStatus(status),
                EventSpecification.searchByKeyword(searchKeyword),
                EventSpecification.byFutureOccurrenceCondition()
            )
        return eventRepository.findAll(specification, pageable).map { EventResponseDto.fromEntity(it) }
    }

    @Transactional(readOnly = true)
    open fun getEvent(id: UUID): EventResponseDto {
        val event = eventRepository.findByIdOrNull(id) ?: throw UrboException(
            "Event not found with id: $id",
            ErrorType.RESOURCE_NOT_FOUND
        )
        return EventResponseDto.fromEntity(event)
    }

    @Transactional(readOnly = true)
    open fun getEventByOccurrenceId(id: UUID): EventResponseDto {
        val event = eventRepository.findDistinctByOccurrencesId(id)
            ?: throw UrboException("Event not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
        return EventResponseDto.fromEntity(event)
    }

    @Transactional
    open fun save(request: Event): Event {
        val incomingIds = request.occurrences.map { it.externalId }
        val existingEvents = eventRepository.findDistinctByOccurrencesExternalIdIn(incomingIds)


        val eventToSave = if(existingEvents.isEmpty()) {
            request
        } else if(existingEvents.size > 1) {
            // Handle case where occurrences on the update event exist across multiple events in our database
            // This indicates a data inconsistency that needs to be resolved by consolidating these occurrences
            // We preserve the original database IDs and visibility settings of existing occurrences to maintain
            // data integrity and references, while merging them into a single new event
            // The process: 1) Map existing occurrences by their external IDs
            //              2) Create copies of incoming occurrences with preserved IDs where matches exist
            //              3) Delete the original events after copying their occurrence data
            val occurrencesByExternalId = existingEvents.flatMap { existingEvent -> existingEvent.occurrences }
                .filter { existingOccurrence -> request.occurrences.any { existingOccurrence.externalId == it.externalId } }
                .associateBy { it.externalId }

            val processedOccurrences = request.occurrences.map { requestOccurrence ->
                if(occurrencesByExternalId.containsKey(requestOccurrence.externalId)) {
                    val existingOccurrence = occurrencesByExternalId[requestOccurrence.externalId]!!
                    requestOccurrence.createCopy(existingOccurrence.id, existingOccurrence.visible)
                } else {
                    requestOccurrence
                }
            }

            request.occurrences = processedOccurrences.toMutableList()

            existingEvents.forEach { existingEvent ->
                eventRepository.delete(existingEvent)
            }
            // we have to flush, otherwise we will face "duplicate key value violates unique constraint" because the occurrences with same externalId are still present
            entityManager.flush()
            request
        }
        else {
            existingEvents.first().updateFrom(request)
        }

        return eventRepository.save(eventToSave)
    }

    @Transactional
    open fun deleteOccurrence(externalId: String) {
        eventRepository.findByOccurrencesExternalId(externalId)?.let { event ->
            event.removeOccurrence(externalId)
            if (event.occurrences.isEmpty()) {
                eventRepository.delete(event)
            } else {
                eventRepository.save(event)
            }
        }
    }

    open fun getAllSources(): List<String> {
        return eventRepository.findDistinctSources()
    }
}
