package io.swcode.urbo.weather.application

data class CurrentWeatherParams(
    val lat: Double,
    val lon: Double,
)

data class ForecastParams(
    val lat: Double,
    val lon: Double,
    val days: Int = 3,
)

data class WeatherParams(
    val date: String,
    val lastDate: String? = null,
    val lat: Double,
    val lon: Double,
)

data class AlertsParams(
    val lat: Double,
    val lon: Double,
)
