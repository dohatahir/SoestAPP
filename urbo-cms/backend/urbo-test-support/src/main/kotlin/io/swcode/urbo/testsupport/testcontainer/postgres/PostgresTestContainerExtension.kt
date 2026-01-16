package io.swcode.urbo.testsupport.testcontainer.postgres

import org.junit.jupiter.api.extension.BeforeAllCallback
import org.junit.jupiter.api.extension.ExtensionContext

class PostgresTestContainerExtension : BeforeAllCallback {
    override fun beforeAll(context: ExtensionContext) {
        System.setProperty(
            "spring.datasource.url",
            PostgresTestContainer.container.jdbcUrl
        )
        System.setProperty(
            "spring.datasource.username",
            PostgresTestContainer.container.username
        )
        System.setProperty(
            "spring.datasource.password",
            PostgresTestContainer.container.password
        )
    }
}