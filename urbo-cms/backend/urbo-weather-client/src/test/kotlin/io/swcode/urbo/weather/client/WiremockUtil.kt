package io.swcode.urbo.weather.client

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.client.ResponseDefinitionBuilder
import com.github.tomakehurst.wiremock.client.WireMock
import com.github.tomakehurst.wiremock.matching.EqualToPattern
import io.swcode.urbo.testsupport.TestUtil
import io.swcode.urbo.testsupport.willReturnJsonBody
import org.springframework.http.HttpStatus

fun WireMockServer.stubBrightSkyCurrentWeatherFromFile(
    lat: String,
    lon: String,
    filePath: String
) {
    stubFor(
        WireMock.get(WireMock.urlPathEqualTo("/current_weather"))
            .withQueryParam("lat", EqualToPattern(lat))
            .withQueryParam("lon", EqualToPattern(lon))
            .willReturnJsonBody(
                HttpStatus.OK,
                TestUtil.readFixtureResource(filePath)
            )
    )
}

fun WireMockServer.stubBrightSkyWeatherFromFile(
    filePath: String
) {
    stubFor(
        WireMock.get(WireMock.urlPathEqualTo("/weather"))
            .willReturnJsonBody(
                HttpStatus.OK,
                TestUtil.readFixtureResource(filePath)
            )
    )
}

fun WireMockServer.stubBrightSkyAlertsFromFile(
    lat: String,
    lon: String,
    filePath: String
) {
    stubFor(
        WireMock.get(WireMock.urlPathEqualTo("/alerts"))
            .withQueryParam("lat", EqualToPattern(lat))
            .withQueryParam("lon", EqualToPattern(lon))
            .willReturnJsonBody(
                HttpStatus.OK,
                TestUtil.readFixtureResource(filePath)
            )
    )
}

fun WireMockServer.stubBrightSkyCurrentWeatherErrorFromFile(
    lat: String,
    lon: String,
) {
    stubFor(
        WireMock.get(WireMock.urlPathEqualTo("/current_weather"))
            .withQueryParam("lat", EqualToPattern(lat))
            .withQueryParam("lon", EqualToPattern(lon))
            .willReturn(ResponseDefinitionBuilder.responseDefinition().withStatus(500))
    )
}