package io.swcode.urbo.cms.app

import de.hypertegrity.orion.HypertegrityConfig
import io.swcode.urbo.cms.adapter.AdapterConfig
import io.swcode.urbo.notification.subscription.NotificationSubscriptionConfig
import io.swcode.urbo.cms.notification.sendinblue.SendinblueNotificationConfig
import io.swcode.urbo.weather.WeatherConfiguration
import io.swcode.urbo.weather.client.BrightSkyWeatherConfiguration
import io.swcode.urbo.stele.SteleConfiguration
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Import
import org.springframework.scheduling.annotation.EnableScheduling

@SpringBootApplication
@ComponentScan(basePackages = ["io.swcode.urbo.cms", "io.swcode.urbo.web", "de.hypertegrity.orion.client"])
@Import(
    AdapterConfig::class,
    HypertegrityConfig::class,
    SteleConfiguration::class,
    SendinblueNotificationConfig::class,
    NotificationSubscriptionConfig::class,
    WeatherConfiguration::class,
    BrightSkyWeatherConfiguration::class,
)
@EnableScheduling
open class UrboCmsApplication

fun main(args: Array<String>) {
    // #region agent log
    try {
        val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
        val maxMemMB = Runtime.getRuntime().maxMemory() / 1024 / 1024
        val totalMemMB = Runtime.getRuntime().totalMemory() / 1024 / 1024
        val logJson = """{"location":"UrboCmsApplication.kt:31","message":"Application startup initiated","data":{"args":"${args.joinToString(",")}","javaVersion":"${System.getProperty("java.version")}","javaHome":"${System.getProperty("java.home")}","maxMemory":"${maxMemMB}MB","totalMemory":"${totalMemMB}MB"},"timestamp":${System.currentTimeMillis()},"sessionId":"debug-session","runId":"run1","hypothesisId":"A"}"""
        java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
    } catch (e: Exception) {}
    // #endregion agent log
    
    try {
        runApplication<UrboCmsApplication>(*args)
        
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val logJson = """{"location":"UrboCmsApplication.kt:45","message":"Application started successfully","data":{},"timestamp":${System.currentTimeMillis()},"sessionId":"debug-session","runId":"run1","hypothesisId":"E"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (e: Exception) {}
        // #endregion agent log
    } catch (e: Throwable) {
        // #region agent log
        try {
            val logFile = java.io.File("d:\\work\\neeeeew\\soest-city-app\\.cursor\\debug.log")
            val stackTrace = e.stackTrace.take(10).joinToString("\\n") { it.toString().replace("\"", "\\\"") }
            var cause = e.cause
            val causeChain = mutableListOf<String>()
            while (cause != null && causeChain.size < 5) {
                causeChain.add("${cause.javaClass.simpleName}: ${(cause.message ?: "null").replace("\"", "\\\"")}")
                cause = cause.cause
            }
            val portCheck = try {
                val socket = java.net.ServerSocket(8080)
                socket.close()
                "available"
            } catch (portErr: java.net.BindException) {
                "in_use"
            } catch (portErr: Exception) {
                "check_failed: ${portErr.message}"
            }
            val causeChainJson = causeChain.joinToString(", ") { "\"${it.replace("\"", "\\\"")}\"" }
            val logJson = """{"location":"UrboCmsApplication.kt:57","message":"Application startup failed","data":{"exceptionType":"${e.javaClass.simpleName}","exceptionMessage":"${(e.message ?: "null").replace("\"", "\\\"")}","causeChain":[$causeChainJson],"port8080Status":"$portCheck","stackTrace":"$stackTrace"},"timestamp":${System.currentTimeMillis()},"sessionId":"debug-session","runId":"run1","hypothesisId":"E"}"""
            java.io.FileWriter(logFile, true).use { it.appendLine(logJson) }
        } catch (logErr: Exception) {}
        // #endregion agent log
        throw e
    }
}
