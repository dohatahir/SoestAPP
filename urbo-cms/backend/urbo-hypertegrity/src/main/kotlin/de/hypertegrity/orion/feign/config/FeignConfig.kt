package de.hypertegrity.orion.feign.config

import de.hypertegrity.orion.feign.decoder.FeignErrorDecoder
import de.hypertegrity.orion.feign.interceptor.FeignInterceptor
import de.hypertegrity.orion.security.TokenManager
import de.hypertegrity.orion.serialization.CustomObjectMapper
import feign.RequestInterceptor
import feign.codec.Decoder
import feign.codec.Encoder
import feign.codec.ErrorDecoder
import org.springframework.beans.factory.ObjectProvider
import org.springframework.cloud.openfeign.support.FeignHttpMessageConverters
import org.springframework.cloud.openfeign.support.HttpMessageConverterCustomizer
import org.springframework.cloud.openfeign.support.ResponseEntityDecoder
import org.springframework.cloud.openfeign.support.SpringDecoder
import org.springframework.cloud.openfeign.support.SpringEncoder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.converter.json.JacksonJsonHttpMessageConverter

@Configuration
open class OrionFeignConfig {

    @Bean
    open fun feignErrorDecoder(): ErrorDecoder = FeignErrorDecoder()

    @Bean
    open fun feignJacksonConverterCustomizer(): HttpMessageConverterCustomizer {
        return HttpMessageConverterCustomizer { converters ->
            converters.removeIf { it is JacksonJsonHttpMessageConverter }
            converters.add(JacksonJsonHttpMessageConverter(CustomObjectMapper.create()))
        }
    }

    @Bean
    open fun feignDecoder(messageConverters: ObjectProvider<FeignHttpMessageConverters>): Decoder {
        return ResponseEntityDecoder(SpringDecoder(messageConverters))
    }

    @Bean
    open fun feignEncoder(messageConverters: ObjectProvider<FeignHttpMessageConverters>): Encoder {
        return SpringEncoder(messageConverters)
    }

    @Bean
    open fun feignInterceptor(tokenManager: TokenManager): RequestInterceptor =
        FeignInterceptor(tokenManager)
}

