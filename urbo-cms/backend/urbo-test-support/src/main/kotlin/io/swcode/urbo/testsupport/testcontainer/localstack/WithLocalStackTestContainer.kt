package io.swcode.urbo.testsupport.testcontainer.localstack

import org.junit.jupiter.api.extension.ExtendWith


@Retention(AnnotationRetention.RUNTIME)
@Target(AnnotationTarget.CLASS)
@ExtendWith(LocalStackTestContainerExtension::class)
annotation class WithLocalStackTestContainer