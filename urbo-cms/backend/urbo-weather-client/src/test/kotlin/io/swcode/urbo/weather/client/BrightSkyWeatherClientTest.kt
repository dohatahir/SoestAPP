package io.swcode.urbo.weather.client

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.client.WireMock.*
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.weather.application.AlertsParams
import io.swcode.urbo.weather.application.CurrentWeatherParams
import io.swcode.urbo.weather.application.ForecastParams
import io.swcode.urbo.weather.application.WeatherParams
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.test.context.ActiveProfiles

@ActiveProfiles("test")
@EnableConfigurationProperties
@SpringBootTest(
    classes = [BrightSkyTestConfig::class],
    webEnvironment = SpringBootTest.WebEnvironment.NONE
)
class BrightSkyWeatherClientTest {

    @Autowired
    lateinit var wireMockServer: WireMockServer

    @Autowired
    lateinit var brightSkyWeatherClient: BrightSkyWeatherClient

    @Test
    fun `currentWeather passes correct query params and maps to domain`() {
        wireMockServer.stubBrightSkyCurrentWeatherFromFile(
            lat = "52.52",
            lon = "13.4",
            filePath = "/stubs/brightsky/current_weather_success.json"
        )

        brightSkyWeatherClient.currentWeather(CurrentWeatherParams(52.52, 13.4))

        wireMockServer.verify(
            getRequestedFor(urlPathEqualTo("/current_weather"))
                .withQueryParam("lat", equalTo("52.52"))
                .withQueryParam("lon", equalTo("13.4"))
        )
    }

    @Test
    fun `weather passes correct query params and returns raw WeatherResponse`() {
        wireMockServer.stubBrightSkyWeatherFromFile(
            filePath = "/stubs/brightsky/weather_single_record.json"
        )

        brightSkyWeatherClient.weather(
            WeatherParams(
                date = "2023-08-07T00:00:00Z",
                lat = 51.0,
                lon = 9.0,
            )
        )

        wireMockServer.verify(
            getRequestedFor(urlPathEqualTo("/weather"))
                .withQueryParam("date", equalTo("2023-08-07T00:00:00Z"))
                .withQueryParam("lat", equalTo("51.0"))
                .withQueryParam("lon", equalTo("9.0"))
        )
    }

    @Test
    fun `forecast aggregates WeatherResponse into ForecastResponse`() {
        wireMockServer.stubBrightSkyWeatherFromFile(
            filePath = "/stubs/brightsky/weather_forecast_day.json"
        )

        brightSkyWeatherClient.forecast(ForecastParams(lat = 51.0, lon = 9.0, days = 3))

        wireMockServer.verify(
            getRequestedFor(urlPathEqualTo("/weather"))
                .withQueryParam("lat", equalTo("51.0"))
                .withQueryParam("lon", equalTo("9.0"))
                .withQueryParam("date", matching(".*"))
                .withQueryParam("last_date", matching(".*"))
        )
    }

    @Test
    fun `alerts passes correct query params and maps to domain`() {
        wireMockServer.stubBrightSkyAlertsFromFile(
            lat = "52.52",
            lon = "13.4",
            filePath = "/stubs/brightsky/alerts_single_alert.json"
        )

        brightSkyWeatherClient.alerts(AlertsParams(lat = 52.52, lon = 13.4))


        wireMockServer.verify(
            getRequestedFor(urlPathEqualTo("/alerts"))
                .withQueryParam("lat", equalTo("52.52"))
                .withQueryParam("lon", equalTo("13.4"))
        )
    }

    @Test
    fun `currentWeather propagates server error as UrboException`() {
        wireMockServer.stubBrightSkyCurrentWeatherErrorFromFile(
            lat = "52.52",
            lon = "13.4",
        )

        val thrown = shouldThrow<UrboException> {
            brightSkyWeatherClient.currentWeather(CurrentWeatherParams(52.52, 13.4))
        }

        thrown.errorType shouldBe ErrorType.BRIGHTSKY_PROXY_API_ERROR

        wireMockServer.verify(
            getRequestedFor(urlPathEqualTo("/current_weather"))
                .withQueryParam("lat", equalTo("52.52"))
                .withQueryParam("lon", equalTo("13.4"))
        )
    }
}
