package io.swcode.urbo.legal.application

import io.kotest.matchers.shouldBe
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.legal.domain.LegalPageRepository
import io.swcode.urbo.legal.domain.LegalPageService
import io.swcode.urbo.legal.domain.LegalPageType
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import org.hamcrest.Matchers.*
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.repository.findByIdOrNull
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post
import org.springframework.test.web.servlet.put
import org.springframework.test.web.servlet.delete
import java.util.UUID

@WithUserContext(permissions = [LegalPermission.LEGAL_PAGE_WRITE])
@OpenApiValidation
class LegalPageControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var legalPageService: LegalPageService

    @Autowired
    private lateinit var legalPageRepository: LegalPageRepository

    @BeforeEach
    fun setup() {
        legalPageRepository.deleteAll()
    }

    private fun createLegalPageRequestJson(
        type: LegalPageType = LegalPageType.IMPRINT,
        language: Language = Language.EN,
        title: String = "Imprint",
        contentHtml: String = "<p>Imprint content</p>",
    ): String {
        val request = mapOf(
            "type" to type.name,
            "translations" to listOf(
                mapOf(
                    "language" to language.name,
                    "title" to title,
                    "contentHtml" to contentHtml,
                )
            )
        )
        return objectMapper.writeValueAsString(request)
    }

    @Test
    fun `should create legal page`() {
        val jsonContent = createLegalPageRequestJson()

        mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = jsonContent
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", notNullValue())
                jsonPath("$.type", `is`(LegalPageType.IMPRINT.name))
                jsonPath("$.translations", hasSize<Any>(1))
                jsonPath("$.translations[0].language", `is`(Language.EN.name))
                jsonPath("$.translations[0].title", `is`("Imprint"))
                jsonPath("$.translations[0].contentHtml", `is`("<p>Imprint content</p>"))
            }
    }

    @Test
    fun `should update legal page`() {
        val createJson = createLegalPageRequestJson(
            type = LegalPageType.IMPRINT,
            language = Language.EN,
            title = "Imprint",
            contentHtml = "<p>Old content</p>"
        )

        val createResult = mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = createJson
        }
            .andExpect { status { isOk() } }
            .andReturn()

        val createdResponseNode = objectMapper.readTree(createResult.response.contentAsString)
        val id = UUID.fromString(createdResponseNode.get("id").asText())

        val updateJson = createLegalPageRequestJson(
            type = LegalPageType.PRIVACY_POLICY,
            language = Language.DE,
            title = "Datenschutz",
            contentHtml = "<p>Neuer Inhalt</p>"
        )

        mockMvc.put("/v1/legal-pages/$id") {
            contentType = MediaType.APPLICATION_JSON
            content = updateJson
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(id.toString()))
                jsonPath("$.type", `is`(LegalPageType.PRIVACY_POLICY.name))
                jsonPath("$.translations", hasSize<Any>(1))
                jsonPath("$.translations[0].language", `is`(Language.DE.name))
                jsonPath("$.translations[0].title", `is`("Datenschutz"))
                jsonPath("$.translations[0].contentHtml", `is`("<p>Neuer Inhalt</p>"))
            }
    }

    @Test
    fun `should get legal page by id`() {
        val createJson = createLegalPageRequestJson()
        val createResult = mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = createJson
        }
            .andExpect { status { isOk() } }
            .andReturn()

        val createdResponseNode = objectMapper.readTree(createResult.response.contentAsString)
        val id = UUID.fromString(createdResponseNode.get("id").asText())

        mockMvc.get("/v1/legal-pages/{id}", id)
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(id.toString()))
                jsonPath("$.type", `is`(LegalPageType.IMPRINT.name))
                jsonPath("$.translations", hasSize<Any>(1))
            }
    }

    @Test
    fun `should get all legal pages`() {
        val firstJson = createLegalPageRequestJson(
            type = LegalPageType.IMPRINT,
            title = "Imprint"
        )

        val secondJson = createLegalPageRequestJson(
            type = LegalPageType.PRIVACY_POLICY,
            title = "Privacy Policy"
        )

        mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = firstJson
        }.andExpect { status { isOk() } }

        mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = secondJson
        }.andExpect { status { isOk() } }

        mockMvc.get("/v1/legal-pages")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$", hasSize<Any>(2))
                jsonPath("$[0].id", notNullValue())
                jsonPath("$[1].id", notNullValue())
            }
    }

    @Test
    fun `should delete legal page`() {
        val createJson = createLegalPageRequestJson()
        val createResult = mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = createJson
        }
            .andExpect { status { isOk() } }
            .andReturn()

        val createdResponseNode = objectMapper.readTree(createResult.response.contentAsString)
        val id = UUID.fromString(createdResponseNode.get("id").asText())

        mockMvc.delete("/v1/legal-pages/{id}", id)
            .andExpect { status { isNoContent() } }

        legalPageRepository.findByIdOrNull(id) shouldBe null
    }

    @Test
    fun `should get legal page by type`() {
        val createJson = createLegalPageRequestJson(
            type = LegalPageType.IMPRINT,
            title = "Imprint"
        )

        mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = createJson
        }.andExpect { status { isOk() } }

        mockMvc.get("/v1/legal-pages/type/{type}", LegalPageType.IMPRINT.name)
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.type", `is`(LegalPageType.IMPRINT.name))
                jsonPath("$.translations", hasSize<Any>(1))
                jsonPath("$.translations[0].title", `is`("Imprint"))
            }
    }

    @Test
    fun `should get localized legal page content`() {

        val request = mapOf(
            "type" to LegalPageType.IMPRINT.name,
            "translations" to listOf(
                mapOf(
                    "language" to Language.EN.name,
                    "title" to "Imprint EN",
                    "contentHtml" to "<p>Imprint in English</p>",
                ),
                mapOf(
                    "language" to Language.DE.name,
                    "title" to "Impressum DE",
                    "contentHtml" to "<p>Impressum auf Deutsch</p>",
                )
            )
        )
        val createJson = objectMapper.writeValueAsString(request)

        mockMvc.post("/v1/legal-pages") {
            contentType = MediaType.APPLICATION_JSON
            content = createJson
        }.andExpect { status { isOk() } }

        mockMvc.get("/v1/legal-pages/content/{type}", LegalPageType.IMPRINT.name) {
            param("language", Language.DE.name)
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.type", `is`(LegalPageType.IMPRINT.name))
                jsonPath("$.language", `is`(Language.DE.name))
                jsonPath("$.title", `is`("Impressum DE"))
                jsonPath("$.contentHtml", `is`("<p>Impressum auf Deutsch</p>"))
            }
    }
}
