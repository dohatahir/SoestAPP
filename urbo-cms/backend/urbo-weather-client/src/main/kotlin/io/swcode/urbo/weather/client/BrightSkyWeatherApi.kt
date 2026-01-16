package io.swcode.urbo.weather.client

import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.service.annotation.GetExchange
import org.springframework.web.service.annotation.HttpExchange

@HttpExchange
interface BrightSkyWeatherApi {

    @GetExchange("/current_weather")
    fun currentWeather(@RequestParam params: Map<String, String>): CurrentWeatherResponse

    @GetExchange("/weather")
    fun weather(@RequestParam params: Map<String, String>): WeatherResponse

    @GetExchange("/alerts")
    fun alerts(@RequestParam params: Map<String, String>): BrightSkyAlertsResponse
}