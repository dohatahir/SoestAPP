package io.swcode.urbo.testsupport

import com.github.tomakehurst.wiremock.client.MappingBuilder
import com.github.tomakehurst.wiremock.client.WireMock.aResponse
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import java.nio.charset.StandardCharsets

object TestUtil {
    fun readFixtureResource(filePath: String): String {
        return this::class.java.getResource(filePath)!!.readText(StandardCharsets.UTF_8)
    }
}

fun <T : MappingBuilder> T.willReturnJsonBody(status: HttpStatus, jsonBody: String): T {
    @Suppress("UNCHECKED_CAST")
    return willReturn(
        aResponse().withStatus(status.value())
            .withHeader("Content-Type", MediaType.APPLICATION_JSON_VALUE).withBody(jsonBody)
    ) as T
}