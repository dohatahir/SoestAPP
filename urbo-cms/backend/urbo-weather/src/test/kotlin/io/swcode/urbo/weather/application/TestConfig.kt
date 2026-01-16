package io.swcode.urbo.weather.application

import io.swcode.urbo.weather.WeatherConfiguration
import io.swcode.urbo.web.UrboWebConfig
import org.springframework.boot.SpringBootConfiguration
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.context.annotation.Import

@SpringBootConfiguration
@EnableAutoConfiguration
@Import(WeatherConfiguration::class, UrboWebConfig::class)
class TestConfig