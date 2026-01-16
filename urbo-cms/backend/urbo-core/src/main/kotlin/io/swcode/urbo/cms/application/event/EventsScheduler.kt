package io.swcode.urbo.cms.application.event

import io.swcode.urbo.cms.domain.model.event.EventService
import io.swcode.urbo.common.logging.createLogger
import net.javacrumbs.shedlock.spring.annotation.SchedulerLock
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component

@Component
@ConditionalOnProperty(name = ["urbo.scheduler.event.enabled"], havingValue = "true", matchIfMissing = true)
open class EventsScheduler(
    private val eventAdapter: EventAdapter,
    private val eventService: EventService
) {
    init {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val adapterClass = eventAdapter?.javaClass?.name ?: "NULL"
            val adapterType = eventAdapter?.javaClass?.simpleName ?: "NULL"
            val logJson = """{"id":"log_${System.currentTimeMillis()}_events_scheduler","timestamp":${System.currentTimeMillis()},"location":"EventsScheduler.kt:init","message":"EventsScheduler created","data":{"eventAdapterClass":"$adapterClass","eventAdapterType":"$adapterType","eventAdapterIsNull":${eventAdapter == null}},"sessionId":"debug-session","runId":"run1","hypothesisId":"C"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
    }

    @Scheduled(fixedRateString = "\${urbo.scheduler.event.fixed-rate}")
    @SchedulerLock(
        name = "event",
        lockAtMostFor = "\${urbo.scheduler.event.lock.at-most}",
        lockAtLeastFor = "\${urbo.scheduler.event.lock.at-least}"
    )
    open fun getAndCreateEvents() {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val adapterClass = eventAdapter?.javaClass?.name ?: "NULL"
            val adapterIsNull = eventAdapter == null
            val thisClass = this.javaClass.name
            val logJson = """{"id":"log_${System.currentTimeMillis()}_scheduler_method","timestamp":${System.currentTimeMillis()},"location":"EventsScheduler.kt:getAndCreateEvents","message":"Scheduler method called","data":{"eventAdapterClass":"$adapterClass","eventAdapterIsNull":$adapterIsNull,"thisClass":"$thisClass","thisIsProxy":${thisClass.contains("$")}},"sessionId":"debug-session","runId":"run2","hypothesisId":"E"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
        
        val events = eventAdapter.getEvents()
        
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"id":"log_${System.currentTimeMillis()}_scheduler_events_fetched","timestamp":${System.currentTimeMillis()},"location":"EventsScheduler.kt:getAndCreateEvents","message":"Events fetched from adapter","data":{"eventCount":${events.size}},"sessionId":"debug-session","runId":"run3","hypothesisId":"F"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
        
        events.forEach { event ->
            try {
                eventService.save(event)
            } catch (e: Exception) {
                val occurrenceIds = event.occurrences.joinToString(separator = ", ") { it.externalId }
                logger.error("Failed to save event: ${event.title} With occurrences: $occurrenceIds", e)
            }
        }
    }

    companion object {
        private val logger = createLogger()
    }
}
