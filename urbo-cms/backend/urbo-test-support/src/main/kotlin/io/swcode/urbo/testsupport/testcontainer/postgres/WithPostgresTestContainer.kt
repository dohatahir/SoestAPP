package io.swcode.urbo.testsupport.testcontainer.postgres

import org.junit.jupiter.api.extension.ExtendWith

@Retention(AnnotationRetention.RUNTIME)
@Target(AnnotationTarget.CLASS)
@ExtendWith(PostgresTestContainerExtension::class)
annotation class WithPostgresTestContainer
