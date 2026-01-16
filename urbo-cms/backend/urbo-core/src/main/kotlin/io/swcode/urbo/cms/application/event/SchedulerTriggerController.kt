package io.swcode.urbo.cms.application.event

import io.swcode.urbo.common.logging.createLogger
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/v1/admin/schedulers")
open class SchedulerTriggerController(
    private val eventsScheduler: EventsScheduler
) {
    private val logger = createLogger()

    @PostMapping("/events/trigger")
    open fun triggerEventsScheduler(): ResponseEntity<Map<String, String>> {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"id":"log_${System.currentTimeMillis()}_manual_trigger","timestamp":${System.currentTimeMillis()},"location":"SchedulerTriggerController.kt:triggerEventsScheduler","message":"Manual scheduler trigger requested","data":{},"sessionId":"debug-session","runId":"run4","hypothesisId":"H"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
        
        return try {
            logger.info("Manually triggering events scheduler...")
            eventsScheduler.getAndCreateEvents()
            
            // #region agent log
            try {
                val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
                val logJson = """{"id":"log_${System.currentTimeMillis()}_manual_trigger_success","timestamp":${System.currentTimeMillis()},"location":"SchedulerTriggerController.kt:triggerEventsScheduler","message":"Manual scheduler trigger completed","data":{},"sessionId":"debug-session","runId":"run4","hypothesisId":"H"}"""
                java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
            } catch (e: Exception) {}
            // #endregion agent log
            
            logger.info("Events scheduler triggered successfully")
            ResponseEntity.ok(mapOf("status" to "success", "message" to "Events scheduler triggered successfully"))
        } catch (e: Exception) {
            // #region agent log
            try {
                val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
                val errorMsg = (e.message ?: "null").replace("\"", "\\\"")
                val logJson = """{"id":"log_${System.currentTimeMillis()}_manual_trigger_error","timestamp":${System.currentTimeMillis()},"location":"SchedulerTriggerController.kt:triggerEventsScheduler","message":"Manual scheduler trigger failed","data":{"error":"$errorMsg","errorType":"${e.javaClass.simpleName}"},"sessionId":"debug-session","runId":"run4","hypothesisId":"H"}"""
                java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
            } catch (logErr: Exception) {}
            // #endregion agent log
            
            logger.error("Failed to trigger events scheduler", e)
            ResponseEntity.status(500).body(mapOf("status" to "error", "message" to (e.message ?: "Unknown error")))
        }
    }
}
