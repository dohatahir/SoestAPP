package io.swcode.urbo.weather.client

import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Configuration

@Configuration
@ComponentScan(basePackages = ["io.swcode.urbo.weather.client"])
open class BrightSkyWeatherConfiguration
