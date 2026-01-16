package io.swcode.urbo.cms.app

import io.swcode.urbo.testsupport.testcontainer.localstack.WithLocalStackTestContainer
import io.swcode.urbo.testsupport.testcontainer.meilisearch.WithMeilisearchTestContainer
import io.swcode.urbo.testsupport.testcontainer.postgres.WithPostgresTestContainer
import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest(properties = ["admin.user.creation-enabled=false"])
@WithPostgresTestContainer
@WithLocalStackTestContainer
@WithMeilisearchTestContainer
class UrboCmsApplicationTest {
    @Test
    fun contextLoads() {
        // just verify application startup
    }
}