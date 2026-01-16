package io.swcode.urbo.cms.adapter.event

import de.hypertegrity.orion.client.EventClient
import io.swcode.urbo.cms.application.event.EventAdapter
import io.swcode.urbo.cms.domain.model.event.Event
import org.springframework.stereotype.Component

@Component
class HypertegrityEventAdapter(
    private val eventClient: EventClient,
    private val orionEventAssembler: OrionEventAssembler
) : EventAdapter {
    init {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"id":"log_${System.currentTimeMillis()}_hypertegrity_adapter","timestamp":${System.currentTimeMillis()},"location":"HypertegrityEventAdapter.kt:init","message":"HypertegrityEventAdapter created","data":{"eventClientClass":"${eventClient.javaClass.name}","orionEventAssemblerClass":"${orionEventAssembler.javaClass.name}"},"sessionId":"debug-session","runId":"run1","hypothesisId":"A"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
    }
    
    override fun getEvents(): List<Event> {
        return orionEventAssembler.toEntity(eventClient.getAllEvents())
    }
}
