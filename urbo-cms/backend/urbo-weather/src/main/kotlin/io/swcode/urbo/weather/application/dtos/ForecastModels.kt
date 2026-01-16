package io.swcode.urbo.weather.application.dtos

import java.time.LocalDate
import java.time.OffsetDateTime

data class DailyForecast(
    val date: LocalDate,
    val minTemperature: Double?,
    val maxTemperature: Double?,
    val rainAmount: Double?,
    val rainProbability: Int?,
    val status: WeatherStatus,
    val hourly: List<HourlyForecast> = emptyList(),
)

data class HourlyForecast(
    val timestamp: OffsetDateTime,
    val temperature: Double?,
    val rainAmount: Double?,
    val rainProbability: Int?,
    val rainProbability6h: Int?,
    val humidity: Double?,
    val dewPoint: Double?,
    val pressure: Double?,
    val visibility: Double?,
    val solar: Double?,
    val sunshine: Double?,
    val windSpeed: Double?,
    val windGustSpeed: Double?,
    val windDirection: Int?,
    val windGustDirection: Int?,
    val cloudCover: Int?,
    val status: WeatherStatus,
)

data class ForecastResponse(
    val days: Int,
    val forecasts: List<DailyForecast>,
)