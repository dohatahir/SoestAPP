package io.swcode.urbo.cms.domain.model.event

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.JpaSpecificationExecutor
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import java.util.UUID

interface EventRepository : JpaRepository<Event, UUID>,
    JpaSpecificationExecutor<Event> {
    fun findDistinctByOccurrencesExternalIdIn(externalIds: List<String>): List<Event>
    fun findDistinctByOccurrencesId(occurrenceId: UUID): Event?
    fun findByOccurrencesExternalId(externalId: String): Event?

    @Query("SELECT DISTINCT n.apiSource FROM Event n")
    fun findDistinctSources(): List<String>

    @Query("SELECT DISTINCT e FROM Event e LEFT JOIN FETCH e.occurrences")
    fun findAllWithOccurrences(): List<Event>
    
    @Query("SELECT DISTINCT e FROM Event e LEFT JOIN FETCH e.sourceCategories sc LEFT JOIN FETCH sc.category WHERE e IN :events")
    fun findAllWithCategories(@Param("events") events: List<Event>): List<Event>
}