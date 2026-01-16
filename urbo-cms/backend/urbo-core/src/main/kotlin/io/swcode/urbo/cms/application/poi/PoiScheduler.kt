package io.swcode.urbo.cms.application.poi

import io.swcode.urbo.common.logging.createLogger
import net.javacrumbs.shedlock.spring.annotation.SchedulerLock
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component

@Component
@ConditionalOnProperty(name = ["urbo.scheduler.poi.enabled"], havingValue = "true", matchIfMissing = true)
open class PoiScheduler(private val poiUpdateService: PoiUpdateService) {

    @Scheduled(fixedRateString = "\${urbo.scheduler.poi.fixed-rate}")
    @SchedulerLock(
        name = "poi",
        lockAtMostFor = "\${urbo.scheduler.poi.lock.at-most}",
        lockAtLeastFor = "\${urbo.scheduler.poi.lock.at-least}"
    )
    open fun getAndCreatePois() {
        try {
            poiUpdateService.update()
        } catch (ex: Exception) {
            logger.error("Exception occurred in getAndCreatePois: {}", ex.message, ex)
        }
    }

    companion object {
        private val logger = createLogger()
    }
}
