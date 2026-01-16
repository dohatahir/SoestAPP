package io.swcode.urbo.weather.application

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.weather.application.dtos.CurrentWeatherView
import io.swcode.urbo.weather.application.dtos.DailyForecast
import io.swcode.urbo.weather.application.dtos.ForecastResponse
import io.swcode.urbo.testsupport.OpenApiValidation
import io.swcode.urbo.weather.WeatherAdapter
import io.swcode.urbo.weather.application.dtos.AlertsResponse
import io.swcode.urbo.weather.application.dtos.WeatherStatus
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.context.annotation.Bean
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.content
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import java.time.LocalDate

@OpenApiValidation
class WeatherProxyControllerTest : BaseControllerTest() {

    companion object {
        var currentWeatherView: ResponseEntity<CurrentWeatherView>? = null
        var forecastResponse: ResponseEntity<ForecastResponse>? = null
    }

    @TestConfiguration
    class TestBeans {
        @Bean
        fun weatherAdapter(): WeatherAdapter = object : WeatherAdapter {
            override fun currentWeather(params: CurrentWeatherParams): ResponseEntity<CurrentWeatherView> =
                currentWeatherView ?: ResponseEntity.ok(
                    CurrentWeatherView(
                        temperature = null,
                        status = WeatherStatus.CLEAR,
                        rainAmount = null,
                        humidity = null,
                    )
                )

            override fun forecast(params: ForecastParams): ResponseEntity<ForecastResponse> =
                forecastResponse ?: ResponseEntity.ok(ForecastResponse(params.days, emptyList()))

            override fun alerts(params: AlertsParams): ResponseEntity<AlertsResponse> =
                ResponseEntity.ok(AlertsResponse())
        }
    }

    @AfterEach
    fun tearDown() {
        currentWeatherView = null
        forecastResponse = null
    }

    @Test
    fun `current weather endpoint maps to view`() {
        val view = CurrentWeatherView(
            temperature = 12.3,
            status = WeatherStatus.RAIN,
            rainAmount = 1.5,
            humidity = null,
        )
        currentWeatherView = ResponseEntity.ok(view)

        mockMvc.perform(get("/weather-proxy/current-weather?lat=52.52&lon=13.4"))
            .andExpect(status().isOk)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$.temperature").value(12.3))
            .andExpect(jsonPath("$.status").value("RAIN"))
    }

    @Test
    fun `forecast endpoint aggregates daily`() {
        forecastResponse = ResponseEntity.ok(
            ForecastResponse(
                days = 3,
                forecasts = listOf(
                    DailyForecast(
                        date = LocalDate.of(2025, 12, 1),
                        minTemperature = 1.0,
                        maxTemperature = 4.0,
                        rainAmount = 0.2,
                        rainProbability = 1,
                        status = WeatherStatus.RAIN,
                    )
                )
            )
        )

        mockMvc.perform(get("/weather-proxy/forecast?days=3&lat=51.0&lon=9.0"))
            .andExpect(status().isOk)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$.forecasts").isArray)
    }
}
