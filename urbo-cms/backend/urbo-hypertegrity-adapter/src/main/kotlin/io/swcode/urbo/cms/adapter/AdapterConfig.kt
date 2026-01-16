package io.swcode.urbo.cms.adapter

import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Configuration

@Configuration
@ComponentScan
open class AdapterConfig {
    init {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"id":"log_${System.currentTimeMillis()}_adapter_config","timestamp":${System.currentTimeMillis()},"location":"AdapterConfig.kt:init","message":"AdapterConfig loaded","data":{},"sessionId":"debug-session","runId":"run1","hypothesisId":"D"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
    }
}