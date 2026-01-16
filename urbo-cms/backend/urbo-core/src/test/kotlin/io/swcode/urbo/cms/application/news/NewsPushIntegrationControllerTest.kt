package io.swcode.urbo.cms.application.news

import io.kotest.matchers.shouldBe
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.news.dto.NewsPushIntegrationRequest
import io.swcode.urbo.cms.application.news.dto.ImagePushRequest
import io.swcode.urbo.cms.domain.model.news.NewsIntegrationService
import io.swcode.urbo.cms.domain.model.news.NewsRepository
import org.hamcrest.Matchers.hasSize
import org.hamcrest.Matchers.`is`
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.post
import java.time.Instant

class NewsPushIntegrationControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var newsService: NewsIntegrationService

    @Autowired
    private lateinit var newsRepository: NewsRepository

    @BeforeEach
    fun clean() {
        newsRepository.deleteAll()
    }

    @Test
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should create a new News via N8n integration`() {
        val dto = NewsPushIntegrationRequest(
            externalId = "ext-1",
            title = "N8n Title",
            subtitle = "Subtitle",
            date = Instant.parse("2025-05-20T12:00:00Z"),
            modified = null,
            source = "TestSource",
            content = "Content from N8n",
            link = "http://example.com",
            image = ImagePushRequest(url = "http://example.com/img.png"),
            sourceCategories = listOf("World", "Tech"),
            authors = listOf("Alice", "Bob")
        )

        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/news") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.title", `is`("N8n Title"))
                jsonPath("$.subtitle", `is`("Subtitle"))
                jsonPath("$.source", `is`("TestSource"))
                jsonPath("$.content", `is`("Content from N8n"))
                jsonPath("$.link", `is`("http://example.com"))
                jsonPath("$.highlight", `is`(false))
                jsonPath("$.categories", hasSize<Any>(2))
                jsonPath("$.authors", hasSize<Any>(2))
            }

        newsRepository.count() shouldBe 1
    }

    @Test
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should update existing News via N8n integration`() {
        val originalDto = NewsPushIntegrationRequest(
            externalId = "ext-2",
            title = "Original",
            subtitle = null,
            date = Instant.now(),
            modified = null,
            source = "Src",
            content = "Original content",
            link = null,
            image = null,
            sourceCategories = listOf(),
            authors = listOf()
        )

        newsService.save(originalDto.toDomain())

        val updatedDto = NewsPushIntegrationRequest(
            externalId = "ext-2",
            title = "Updated Title",
            subtitle = "Now with subtitle",
            date = Instant.parse("2025-05-21T08:00:00Z"),
            modified = Instant.parse("2025-05-21T09:00:00Z"),
            source = "SrcUpdated",
            content = "Updated content",
            link = "http://updated",
            image = ImagePushRequest(url = "http://example.com/new.png"),
            sourceCategories = listOf(),
            authors = listOf("Charlie")
        )

        val json = objectMapper.writeValueAsString(updatedDto)

        mockMvc.post("/api/v1/integrations/news") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.title", `is`("Updated Title"))
                jsonPath("$.subtitle", `is`("Now with subtitle"))
                jsonPath("$.source", `is`("SrcUpdated"))
                jsonPath("$.content", `is`("Updated content"))
                jsonPath("$.link", `is`("http://updated"))
                jsonPath("$.highlight", `is`(false))
                jsonPath("$.categories", hasSize<Any>(0))
                jsonPath("$.authors", hasSize<Any>(1))
            }

        newsRepository.count() shouldBe 1
    }

    @WithMockUser(authorities = [])
    @Test
    fun `should forbid when missing N8N_WRITE permission`() {
        val dto = NewsPushIntegrationRequest(
            externalId = "should-not",
            title = "X",
            subtitle = null,
            date = Instant.now(),
            modified = null,
            source = "X",
            content = "X",
            link = null,
            image = null,
            sourceCategories = emptyList(),
            authors = emptyList()
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/news") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }
            .andExpect { status { isForbidden() } }
    }
}
