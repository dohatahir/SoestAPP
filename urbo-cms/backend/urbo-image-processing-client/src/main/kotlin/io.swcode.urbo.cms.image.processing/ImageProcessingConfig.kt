package io.swcode.urbo.cms.image.processing

import okhttp3.OkHttpClient
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Configuration

@Configuration
@ComponentScan
open class ImageProcessingConfig {
    @Bean
    open fun okHttpClient(): OkHttpClient {
        return OkHttpClient()
    }
}