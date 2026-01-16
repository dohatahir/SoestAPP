package io.swcode.urbo.weather.client

import com.github.tomakehurst.wiremock.WireMockServer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import

@Import(BrightSkyWeatherConfiguration::class)
class BrightSkyTestConfig {

    @Bean(initMethod = "start", destroyMethod = "stop")
    fun wireMockServer(): WireMockServer =
        WireMockServer(9561)
}
