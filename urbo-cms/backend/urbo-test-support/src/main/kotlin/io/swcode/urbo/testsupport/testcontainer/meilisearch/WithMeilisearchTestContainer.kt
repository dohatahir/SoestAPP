package io.swcode.urbo.testsupport.testcontainer.meilisearch

import org.junit.jupiter.api.extension.ExtendWith

@Retention(AnnotationRetention.RUNTIME)
@Target(AnnotationTarget.CLASS)
@ExtendWith(MeilisearchTestContainerExtension::class)
annotation class WithMeilisearchTestContainer