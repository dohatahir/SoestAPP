package io.swcode.urbo.cms.infrastructure.configuration

import io.swcode.urbo.cms.application.citizenService.CitizenAdapter
import io.swcode.urbo.cms.application.event.EventAdapter
import io.swcode.urbo.cms.application.news.NewsAdapter
import io.swcode.urbo.cms.application.parking.ParkingAdapter
import io.swcode.urbo.cms.application.poi.PoiAdapter
import io.swcode.urbo.cms.application.waste.WasteAdapter
import io.swcode.urbo.common.logging.createLogger
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration
open class AdapterConfiguration {
    private val logger = createLogger()

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(name = ["urbo.scheduler.event.enabled"], havingValue = "false")
    open fun eventAdapter(): EventAdapter {
        logger.info("Creating placeholder EventAdapter because scheduler is disabled")
        return EventAdapter { emptyList() }
    }

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(name = ["urbo.scheduler.citizen-service.enabled"], havingValue = "false")
    open fun citizenAdapter(): CitizenAdapter {
        logger.info("Creating placeholder CitizenAdapter because scheduler is disabled")
        return CitizenAdapter { emptyList() }
    }

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(name = ["urbo.scheduler.news.enabled"], havingValue = "false")
    open fun newsAdapter(): NewsAdapter {
        logger.info("Creating placeholder NewsAdapter because scheduler is disabled")
        return NewsAdapter { emptyList() }
    }

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(name = ["urbo.scheduler.parking.enabled"], havingValue = "false")
    open fun parkingAdapter(): ParkingAdapter {
        logger.info("Creating placeholder ParkingAdapter because scheduler is disabled")
        return ParkingAdapter { emptyList() }
    }

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(name = ["urbo.scheduler.poi.enabled"], havingValue = "false")
    open fun poiAdapter(): PoiAdapter {
        logger.info("Creating placeholder PoiAdapter because scheduler is disabled")
        return PoiAdapter { emptyList() }
    }

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(name = ["urbo.scheduler.waste-collection.enabled"], havingValue = "false")
    open fun wasteAdapter(): WasteAdapter {
        logger.info("Creating placeholder WasteAdapter because scheduler is disabled")
        return WasteAdapter { emptyList() }
    }
}
