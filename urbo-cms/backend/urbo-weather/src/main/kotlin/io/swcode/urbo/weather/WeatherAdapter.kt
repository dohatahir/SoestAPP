package io.swcode.urbo.weather

import io.swcode.urbo.weather.application.AlertsParams
import io.swcode.urbo.weather.application.CurrentWeatherParams
import io.swcode.urbo.weather.application.ForecastParams
import io.swcode.urbo.weather.application.dtos.AlertsResponse
import io.swcode.urbo.weather.application.dtos.CurrentWeatherView
import io.swcode.urbo.weather.application.dtos.ForecastResponse
import org.springframework.http.ResponseEntity

interface WeatherAdapter {
    fun currentWeather(params: CurrentWeatherParams): ResponseEntity<CurrentWeatherView>
    fun forecast(params: ForecastParams): ResponseEntity<ForecastResponse>
    fun alerts(params: AlertsParams): ResponseEntity<AlertsResponse>
}