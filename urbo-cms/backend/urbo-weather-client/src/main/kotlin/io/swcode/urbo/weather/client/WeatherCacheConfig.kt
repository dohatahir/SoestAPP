package io.swcode.urbo.weather.client

import com.github.benmanes.caffeine.cache.Caffeine
import org.springframework.cache.annotation.EnableCaching
import org.springframework.cache.caffeine.CaffeineCacheManager
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import java.time.Duration

@Configuration
@EnableCaching(proxyTargetClass = true)
open class WeatherCacheConfig {

    @Bean
    open fun cacheManager(): CaffeineCacheManager {
        return CaffeineCacheManager().apply {
            setCaffeine(
                Caffeine.newBuilder()
                    .expireAfterWrite(Duration.ofMinutes(15))
                    .maximumSize(10_000)
            )
            isAllowNullValues = false
        }
    }
}
