package io.swcode.urbo.weather.client

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpStatusCode
import org.springframework.web.client.RestClient
import org.springframework.web.client.support.RestClientAdapter
import org.springframework.web.service.invoker.HttpServiceProxyFactory

@Configuration
open class BrightSkyHttpClientConfig(

    @param:Value($$"${brightsky.api.base-url:https://api.brightsky.dev}")
    private val baseUrl: String,
) {

    @Bean
    open fun restClientBuilder(): RestClient.Builder =
        RestClient.builder()

    @Bean
    open fun brightSkyRestClient(builder: RestClient.Builder): RestClient =
        builder
            .baseUrl(baseUrl)
            .defaultStatusHandler(HttpStatusCode::isError) { _, response ->
                throw UrboException(
                    "Brightsky request failed with status ${response.statusCode}.",
                    ErrorType.BRIGHTSKY_PROXY_API_ERROR
                )
            }
            .build()

    @Bean
    open fun brightSkyWeatherApi(brightSkyRestClient: RestClient): BrightSkyWeatherApi {
        val factory = HttpServiceProxyFactory
            .builderFor(RestClientAdapter.create(brightSkyRestClient))
            .build()

        return factory.createClient(BrightSkyWeatherApi::class.java)
    }
}