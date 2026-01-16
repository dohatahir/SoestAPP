package io.swcode.urbo.weather.client

import io.swcode.urbo.weather.WeatherAdapter
import io.swcode.urbo.weather.application.*
import io.swcode.urbo.weather.application.dtos.*
import org.springframework.cache.annotation.Cacheable
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Service
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter

@Service
open class BrightSkyWeatherClient(
    private val brightSkyApi: BrightSkyWeatherApi
) : WeatherAdapter {

    @Cacheable("brightsky_current_weather")
    override fun currentWeather(params: CurrentWeatherParams): ResponseEntity<CurrentWeatherView> {
        val body = brightSkyApi.currentWeather(params.toQuery())
        return ResponseEntity.ok(body.toDomain())
    }

    @Cacheable("brightsky_forecast")
    override fun forecast(params: ForecastParams): ResponseEntity<ForecastResponse> {
        val now = OffsetDateTime.now()
        val last = now.plusDays(params.days.toLong())
        val fmt = DateTimeFormatter.ISO_OFFSET_DATE_TIME

        val weatherParams = WeatherParams(
            date = fmt.format(now),
            lastDate = fmt.format(last),
            lat = params.lat,
            lon = params.lon,
        )

        val mapped = weather(weatherParams).body?.toDomain(params.days)

        return ResponseEntity.ok(mapped)
    }

    @Cacheable("brightsky_weather")
    open fun weather(params: WeatherParams): ResponseEntity<WeatherResponse> =
        ResponseEntity.ok(brightSkyApi.weather(params.toQuery()))

    @Cacheable("brightsky_alerts")
    override fun alerts(params: AlertsParams): ResponseEntity<AlertsResponse> {
        val body = brightSkyApi.alerts(params.toQuery())
        return ResponseEntity.ok(body.toDomain())
    }
}
