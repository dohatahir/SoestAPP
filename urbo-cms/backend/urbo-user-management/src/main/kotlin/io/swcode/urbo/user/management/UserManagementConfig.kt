package io.swcode.urbo.user.management

import org.springframework.boot.persistence.autoconfigure.EntityScan
import org.springframework.context.ApplicationContext
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Configuration
import org.springframework.data.jpa.repository.config.EnableJpaRepositories
import org.springframework.http.support.JacksonHandlerInstantiator
import tools.jackson.databind.json.JsonMapper

@Configuration
@ComponentScan(basePackages = ["io.swcode.urbo.user.management"])
@EntityScan(basePackages = ["io.swcode.urbo.user.management"])
@EnableJpaRepositories(basePackages = ["io.swcode.urbo.user.management"])
open class UserManagementConfig {
    @Bean
    open fun jsonMapper(applicationContext: ApplicationContext, builder: JsonMapper.Builder): JsonMapper {
        return builder
            .handlerInstantiator(JacksonHandlerInstantiator(applicationContext.autowireCapableBeanFactory))
            .build()
    }
}
