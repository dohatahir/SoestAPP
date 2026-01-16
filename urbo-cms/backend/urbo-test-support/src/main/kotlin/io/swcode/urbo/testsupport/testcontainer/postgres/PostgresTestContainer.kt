package io.swcode.urbo.testsupport.testcontainer.postgres

import org.testcontainers.containers.PostgreSQLContainer

object PostgresTestContainer {
    val container = PostgreSQLContainer("postgres:16-alpine")
        .withReuse(true)

    init {
        container.start()
    }
}