package de.hypertegrity.orion.client

import de.hypertegrity.orion.dto.EventOrionDto
import de.hypertegrity.orion.feign.config.OrionFeignConfig
import de.hypertegrity.orion.util.fetchAllPaginatedData
import org.springframework.beans.factory.annotation.Value
import org.springframework.cloud.openfeign.FeignClient
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestParam

@FeignClient(
    name = "events",
    url = "\${orion.api.event.url}",
    configuration = [OrionFeignConfig::class]
)
fun interface EventApi {
    @GetMapping
    fun getEvents(
        @RequestHeader("Fiware-Service") fiwareService: String,
        @RequestHeader("Fiware-ServicePath") fiwareServicePath: String,
        @RequestParam("limit") limit: Int,
        @RequestParam("offset") offset: Int,
        @RequestParam("options") options: String,
    ): ResponseEntity<List<EventOrionDto>>
}

@Component
class EventClient(
    private val eventApi: EventApi,
    @param:Value("\${orion.fiware.service.path.events}") private val fiwareServicePath: String,
    @param:Value("\${orion.fiware.service}") private val fiwareService: String,
    @param:Value("\${orion.fetch.limit}") private val fetchLimit: Int
) {
    init {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"id":"log_${System.currentTimeMillis()}_event_client","timestamp":${System.currentTimeMillis()},"location":"EventApi.kt:init","message":"EventClient created","data":{"eventApiClass":"${eventApi.javaClass.name}","fiwareService":"$fiwareService","fiwareServicePath":"$fiwareServicePath"},"sessionId":"debug-session","runId":"run1","hypothesisId":"B"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
    }
    
    fun getAllEvents(): List<EventOrionDto> {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"id":"log_${System.currentTimeMillis()}_event_client_fetch","timestamp":${System.currentTimeMillis()},"location":"EventApi.kt:getAllEvents","message":"Fetching events from Orion","data":{"fiwareService":"$fiwareService","fiwareServicePath":"$fiwareServicePath","fetchLimit":$fetchLimit},"sessionId":"debug-session","runId":"run3","hypothesisId":"F"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
        
        val result = try {
            fetchAllPaginatedData(
                fetchData = { offset ->
                    // #region agent log
                    try {
                        val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
                        val logJson = """{"id":"log_${System.currentTimeMillis()}_event_api_call","timestamp":${System.currentTimeMillis()},"location":"EventApi.kt:getAllEvents:fetchData","message":"Calling EventApi.getEvents","data":{"offset":$offset,"fiwareService":"$fiwareService","fiwareServicePath":"$fiwareServicePath"},"sessionId":"debug-session","runId":"run3","hypothesisId":"F"}"""
                        java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
                    } catch (e: Exception) {}
                    // #endregion agent log
                    
                    try {
                        val response = eventApi.getEvents(
                            fiwareService,
                            fiwareServicePath,
                            fetchLimit,
                            offset = offset,
                            options = "count,keyValues"
                        )
                        
                        // #region agent log
                        try {
                            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
                            val eventCount = response.body?.size ?: 0
                            val statusCode = response.statusCode.value()
                            val logJson = """{"id":"log_${System.currentTimeMillis()}_event_api_response","timestamp":${System.currentTimeMillis()},"location":"EventApi.kt:getAllEvents:fetchData","message":"EventApi.getEvents response","data":{"statusCode":$statusCode,"eventCount":$eventCount,"offset":$offset},"sessionId":"debug-session","runId":"run3","hypothesisId":"F"}"""
                            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
                        } catch (e: Exception) {}
                        // #endregion agent log
                        
                        response
                    } catch (e: Exception) {
                        // #region agent log
                        try {
                            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
                            val errorMsg = (e.message ?: "null").replace("\"", "\\\"").replace("\n", "\\n")
                            val errorType = e.javaClass.simpleName
                            val causeMsg = (e.cause?.message ?: "null").replace("\"", "\\\"").replace("\n", "\\n")
                            val logJson = """{"id":"log_${System.currentTimeMillis()}_event_api_error","timestamp":${System.currentTimeMillis()},"location":"EventApi.kt:getAllEvents:fetchData","message":"EventApi.getEvents FAILED","data":{"errorType":"$errorType","errorMessage":"$errorMsg","causeMessage":"$causeMsg","offset":$offset},"sessionId":"debug-session","runId":"run3","hypothesisId":"F"}"""
                            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
                        } catch (logErr: Exception) {}
                        // #endregion agent log
                        throw e
                    }
                },
                fetchLimit = fetchLimit
            )
        } catch (e: Exception) {
            // #region agent log
            try {
                val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
                val errorMsg = (e.message ?: "null").replace("\"", "\\\"").replace("\n", "\\n")
                val errorType = e.javaClass.simpleName
                val logJson = """{"id":"log_${System.currentTimeMillis()}_event_client_error","timestamp":${System.currentTimeMillis()},"location":"EventApi.kt:getAllEvents","message":"getAllEvents FAILED","data":{"errorType":"$errorType","errorMessage":"$errorMsg"},"sessionId":"debug-session","runId":"run3","hypothesisId":"F"}"""
                java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
            } catch (logErr: Exception) {}
            // #endregion agent log
            throw e
        }
        
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"id":"log_${System.currentTimeMillis()}_event_client_result","timestamp":${System.currentTimeMillis()},"location":"EventApi.kt:getAllEvents","message":"getAllEvents completed","data":{"totalEvents":${result.size}},"sessionId":"debug-session","runId":"run3","hypothesisId":"F"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
        
        return result
    }
}
