package io.swcode.urbo.weather.application

import io.swcode.urbo.weather.WeatherAdapter
import io.swcode.urbo.weather.application.dtos.AlertsResponse
import io.swcode.urbo.weather.application.dtos.CurrentWeatherView
import io.swcode.urbo.weather.application.dtos.ForecastResponse
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.ModelAttribute
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/weather-proxy")
open class WeatherProxyController(
    private val client: WeatherAdapter,
) {

    @GetMapping("/current-weather")
    fun currentWeather(@ModelAttribute params: CurrentWeatherParams): ResponseEntity<CurrentWeatherView> =
        client.currentWeather(params)

    @GetMapping("/forecast")
    fun forecast(@ModelAttribute params: ForecastParams): ResponseEntity<ForecastResponse> =
        client.forecast(params)


    @GetMapping("/alerts")
    fun alerts(@ModelAttribute params: AlertsParams): ResponseEntity<AlertsResponse> =
        client.alerts(params)
}
