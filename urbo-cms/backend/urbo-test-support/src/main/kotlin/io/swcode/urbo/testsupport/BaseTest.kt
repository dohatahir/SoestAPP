package io.swcode.urbo.testsupport

import com.fasterxml.jackson.annotation.JsonInclude
import io.swcode.urbo.flyway.UrboFlywayConfiguration
import jakarta.transaction.Transactional
import org.junit.jupiter.api.extension.ExtendWith
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.context.annotation.Import
import org.springframework.test.context.ActiveProfiles
import org.springframework.test.context.DynamicPropertyRegistry
import org.springframework.test.context.DynamicPropertySource
import org.springframework.test.context.junit.jupiter.SpringExtension
import org.testcontainers.containers.PostgreSQLContainer
import tools.jackson.module.kotlin.jsonMapper


@ExtendWith(SpringExtension::class)
@ActiveProfiles("test")
@SpringBootTest
@Transactional
@Import(UrboFlywayConfiguration::class)
abstract class BaseTest {

    val objectMapper = jsonMapper {
        changeDefaultPropertyInclusion { incl ->
            incl.withValueInclusion(JsonInclude.Include.NON_NULL)
        }
    }

    companion object {
        private val postgreSQLContainer = PostgreSQLContainer<Nothing>("postgres:latest")

        @DynamicPropertySource
        @JvmStatic
        fun registerDynamicProperties(registry: DynamicPropertyRegistry) {
            registry.add("spring.datasource.url", postgreSQLContainer::getJdbcUrl)
            registry.add("spring.datasource.username", postgreSQLContainer::getUsername)
            registry.add("spring.datasource.password", postgreSQLContainer::getPassword)
            postgreSQLContainer.withReuse(true)
            postgreSQLContainer.start()
        }
    }
}
