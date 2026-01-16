package io.swcode.urbo.weather.client

import io.swcode.urbo.weather.application.AlertsParams
import io.swcode.urbo.weather.application.CurrentWeatherParams
import io.swcode.urbo.weather.application.WeatherParams

fun CurrentWeatherParams.toQuery(): Map<String, String> = buildMap {
    put("lat", lat.toString())
    put("lon", lon.toString())
}

fun WeatherParams.toQuery(): Map<String, String> = buildMap {
    put("date", date)
    lastDate?.let { put("last_date", it) }
    put("lat", lat.toString())
    put("lon", lon.toString())
}

fun AlertsParams.toQuery(): Map<String, String> = buildMap {
    put("lat", lat.toString())
    put("lon", lon.toString())
}
