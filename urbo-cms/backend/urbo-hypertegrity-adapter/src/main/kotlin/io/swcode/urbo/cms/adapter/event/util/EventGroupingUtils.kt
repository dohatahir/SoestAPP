package io.swcode.urbo.cms.adapter.event.util

import de.hypertegrity.orion.dto.EventOrionDto
import io.swcode.urbo.cms.domain.model.event.EventService
import java.time.Instant

fun List<EventOrionDto>.groupByRelationships(): List<Set<EventOrionDto>> {
    val eventMap = associateBy { it.id }
    val connectionMap = buildConnectionMap(eventMap)
    val groups = findGroups(connectionMap)

    return groups.map { ids ->
        ids.mapNotNull { eventMap[it] }
            .groupBy { Triple(it.name.trim(), it.description?.trim(), it.startDate) }
            .values
            .flatMap { duplicates ->
                duplicates.sortedWith(
                    compareByDescending<EventOrionDto> { it.dateModified ?: Instant.MIN }
                        .thenByDescending { it.dateCreated }
                        .thenBy { it.id }
                ).take(1)
            }
            .toSet()
    }
}

private fun buildConnectionMap(events: Map<String, EventOrionDto>): Map<String, MutableSet<String>> {

    val graph = mutableMapOf<String, MutableSet<String>>()

    events.values.forEach { e ->
        e.subEvent?.forEach { addEdge(graph, e.id, it) }
        e.superEvent?.let { addEdge(graph, e.id, it) }
        graph.putIfAbsent(e.id, mutableSetOf(e.id))
    }

    val list = events.values.toList()
    list.forEachIndexed { i, a ->
        list.drop(i + 1).forEach { b ->
            if (EventSimilarityUtil.areSimilar(a, b)) addEdge(graph, a.id, b.id)
        }
    }

    return graph
}

private fun findGroups(connectionMap: Map<String, MutableSet<String>>): List<Set<String>> {
    val visited = mutableSetOf<String>()
    val groups = mutableListOf<Set<String>>()

    connectionMap.keys.forEach { eventId ->
        if (!visited.contains(eventId)) {
            val group = mutableSetOf<String>()
            depthFirstSearch(eventId, connectionMap, visited, group)
            groups.add(group)
        }
    }

    return groups
}

private fun depthFirstSearch(
    currentId: String,
    connectionMap: Map<String, Set<String>>,
    visited: MutableSet<String>,
    group: MutableSet<String>
) {
    if (visited.add(currentId)) {
        group.add(currentId)
        connectionMap[currentId]?.forEach { neighborId ->
            depthFirstSearch(neighborId, connectionMap, visited, group)
        }
    }
}

fun List<EventOrionDto>.filterValidEvents(): List<EventOrionDto> {
    return this.filter { event ->
        val startDate = event.startDate
        val endDate = event.endDate
        !endDate.isBefore(startDate) && !event.deleted
    }
}

fun List<EventOrionDto>.handleDeletedEvents(eventService: EventService): List<EventOrionDto> {
    val deletedEvents = this.filter { it.deleted }
    deletedEvents.forEach { eventService.deleteOccurrence(it.id) }
    return this.filterNot { it.deleted }
}

private fun addEdge(g: MutableMap<String, MutableSet<String>>, a: String, b: String) {
    g.getOrPut(a) { mutableSetOf() }.add(b)
    g.getOrPut(b) { mutableSetOf() }.add(a)
}