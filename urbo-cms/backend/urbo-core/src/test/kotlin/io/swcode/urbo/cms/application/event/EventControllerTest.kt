package io.swcode.urbo.cms.application.event

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import io.swcode.urbo.cms.testutil.TestDataProvider
import org.hamcrest.Matchers.containsInAnyOrder
import org.hamcrest.Matchers.hasSize
import org.hamcrest.Matchers.`is`
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.test.web.servlet.get
import java.time.Instant
import java.time.temporal.ChronoUnit

class EventControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var testDataProvider: TestDataProvider


    @Test
    @OpenApiValidation
    fun `should get events`() {
        val event = testDataProvider.createEvent(1, Instant.now().plus(1, ChronoUnit.DAYS))

        mockMvc
            .get("/v1/events")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.content.size()", `is`(1))
                jsonPath("$.content[0].id", `is`(event.id.toString()))
            }
    }

    @Test
    @OpenApiValidation
    fun `should get event by id`() {
        val event = testDataProvider.createEvent(1)

        mockMvc
            .get("/v1/events/{id}", event.id)
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(event.id.toString()))
                jsonPath("$.title", `is`(event.title))
            }
    }

    @Test
    @OpenApiValidation
    fun `should get event by occurrenceId`() {
        val event = testDataProvider.createEvent(1)

        mockMvc
            .get("/v1/event-occurrences/{occurrenceId}/event", event.occurrences[0].id)
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(event.id.toString()))
                jsonPath("$.title", `is`(event.title))
            }
    }

    @Test
    @OpenApiValidation
    fun `should get event sources`() {
        testDataProvider.createEvent(
            occurrenceCount = 1,
            startAt = Instant.now(),
            apiSource = "apiSourceOne",
            sourceUrl = "urlOne"
        )
        testDataProvider.createEvent(
            occurrenceCount = 1,
            startAt = Instant.now(),
            apiSource = "apiSourceTwo",
            sourceUrl = "urlTwo"
        )

        mockMvc
            .get("/v1/events/api-sources")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$", hasSize<Any>(2))
                jsonPath("$", containsInAnyOrder("apiSourceOne", "apiSourceTwo"))
            }
    }

    @Test
    fun `should validate categoryIds as UUIDs`() {
        val invalidUuid = "invalid-uuid"

        mockMvc
            .get("/v1/events?categoryIds=$invalidUuid")
            .andExpect { status { isBadRequest() } }
            .andExpect {
                jsonPath("$.detail", `is`("Failed to convert 'categoryIds' with value: 'invalid-uuid'"))
            }
    }

    @Test
    fun `should validate exclude as UUIDs`() {
        val invalidUuid = "invalid-uuid"

        mockMvc
            .get("/v1/events?exclude=$invalidUuid")
            .andExpect { status { isBadRequest() } }
            .andExpect {
                jsonPath("$.detail", `is`("Failed to convert 'exclude' with value: 'invalid-uuid'"))
            }
    }
}