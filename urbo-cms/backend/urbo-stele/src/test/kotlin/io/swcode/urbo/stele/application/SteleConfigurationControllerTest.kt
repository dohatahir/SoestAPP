package io.swcode.urbo.stele.application

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.stele.testutil.SteleTestDataProvider
import io.swcode.urbo.testsupport.OpenApiValidation
import org.hamcrest.Matchers.`is`
import org.hamcrest.Matchers.notNullValue
import org.junit.jupiter.api.BeforeEach
import org.hamcrest.Matchers.*
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.delete
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post
import org.springframework.test.web.servlet.put
import java.time.Duration
import java.util.UUID

@WithUserContext(permissions = [StelePermission.STELE_CONFIGURATION_WRITE])
@OpenApiValidation
class SteleConfigurationControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var data: SteleTestDataProvider

    private lateinit var folderId: UUID
    private lateinit var configId: UUID

    @BeforeEach
    fun setup() {
        folderId = data.folder(name = "Test Folder", description = "for tests").id
        val cfg = data.createSteleConfiguration(
            name = "Test Stele Configuration",
            tickerEnabled = true,
            tickerFilter = "category:news",
            slideDuration = Duration.ofSeconds(5),
            widgetCount = 1,
            folderId = folderId,
            takeCount = 3
        )
        configId = cfg.id
    }

    @Test
    fun `should get all stele configurations`() {
        mockMvc.get("/v1/stele-configurations")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.content.size()", `is`(1))
                jsonPath("$.content[0].id", `is`(configId.toString()))
                jsonPath("$.content[0].name", `is`("Test Stele Configuration"))
                jsonPath("$.content[0].ticker.enabled", `is`(true))
                jsonPath("$.content[0].ticker.filter", `is`("category:news"))
                jsonPath("$.content[0].screensaver.slideDurationSeconds", `is`(5))
                jsonPath("$.content[0].screensaver.selections.size()", `is`(1))
                jsonPath("$.content[0].screensaver.selections[0].folderId", `is`(folderId.toString()))
                jsonPath("$.content[0].screensaver.selections[0].takeCount", `is`(3))
                jsonPath("$.content[0].widgets.size()", `is`(1))
                jsonPath("$.content[0].widgets[0].geometry", `is`("LANDSCAPE"))
                jsonPath("$.content[0].widgets[0].position", `is`(0))
                jsonPath("$.content[0].widgets[0].type", `is`("news"))
                jsonPath("$.content[0].widgets[0].filter", `is`("filter"))
                jsonPath("$.content[0].contentPages.size()", `is`(1))
                jsonPath("$.content[0].contentPages[0].type", `is`("HELP"))
                jsonPath("$.content[0].contentPages[0].pageTranslations.size()", `is`(2))
                jsonPath("$.content[0].contentPages[0].pageTranslations[0].language", `is`("EN"))
                jsonPath("$.content[0].contentPages[0].pageTranslations[0].title", `is`("Help"))
            }
    }

    @Test
    fun `should get stele configuration by id`() {
        mockMvc.get("/v1/stele-configurations/$configId")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(configId.toString()))
                jsonPath("$.name", `is`("Test Stele Configuration"))
                jsonPath("$.ticker.enabled", `is`(true))
                jsonPath("$.ticker.filter", `is`("category:news"))
                jsonPath("$.screensaver.slideDurationSeconds", `is`(5))
                jsonPath("$.screensaver.selections.size()", `is`(1))
                jsonPath("$.screensaver.selections[0].folderId", `is`(folderId.toString()))
                jsonPath("$.screensaver.selections[0].takeCount", `is`(3))
                jsonPath("$.widgets.size()", `is`(1))
                jsonPath("$.widgets[0].geometry", `is`("LANDSCAPE"))
                jsonPath("$.widgets[0].position", `is`(0))
                jsonPath("$.widgets[0].type", `is`("news"))
                jsonPath("$.widgets[0].filter", `is`("filter"))
                jsonPath("$.contentPages.size()", `is`(1))
                jsonPath("$.contentPages[0].type", `is`("HELP"))
                jsonPath("$.contentPages[0].pageTranslations.size()", `is`(2))
                jsonPath("$.contentPages[0].pageTranslations[0].language", `is`("EN"))
                jsonPath("$.contentPages[0].pageTranslations[0].title", `is`("Help"))
            }
    }

    @Test
    fun `should create stele configuration`() {
        val dto = data.createSteleConfigurationDto(
            name = "New Stele Configuration",
            tickerEnabled = false,
            tickerFilter = "category:events",
            slideDurationSeconds = 10,
            folderId = folderId,
            takeCount = 5
        )

        mockMvc.post("/v1/stele-configurations") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", notNullValue())
                jsonPath("$.name", `is`("New Stele Configuration"))
                jsonPath("$.ticker.enabled", `is`(false))
                jsonPath("$.ticker.filter", `is`("category:events"))
                jsonPath("$.screensaver.slideDurationSeconds", `is`(10))
                jsonPath("$.screensaver.selections.size()", `is`(1))
                jsonPath("$.screensaver.selections[0].folderId", `is`(folderId.toString()))
                jsonPath("$.screensaver.selections[0].takeCount", `is`(5))
                jsonPath("$.widgets.size()", `is`(1))
                jsonPath("$.widgets[0].geometry", `is`("LANDSCAPE"))
                jsonPath("$.widgets[0].position", `is`(0))
                jsonPath("$.widgets[0].type", `is`("news"))
                jsonPath("$.widgets[0].filter", `is`("filter"))
                jsonPath("$.contentPages.size()", `is`(1))
                jsonPath("$.contentPages[0].type", `is`("HELP"))
                jsonPath("$.contentPages[0].pageTranslations.size()", `is`(2))
                jsonPath("$.contentPages[0].pageTranslations[0].language", `is`("EN"))
                jsonPath("$.contentPages[0].pageTranslations[0].title", `is`("Help"))
            }
    }

    @Test
    fun `should update stele configuration`() {
        val dto = data.updateSteleConfigurationDto(
            name = "Updated Stele Configuration",
            tickerEnabled = false,
            tickerFilter = "category:updated",
            slideDurationSeconds = 15,
            folderId = folderId,
            takeCount = 7
        )

        mockMvc.put("/v1/stele-configurations/$configId") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", `is`(configId.toString()))
                jsonPath("$.name", `is`("Updated Stele Configuration"))
                jsonPath("$.ticker.enabled", `is`(false))
                jsonPath("$.ticker.filter", `is`("category:updated"))
                jsonPath("$.screensaver.slideDurationSeconds", `is`(15))
                jsonPath("$.screensaver.selections.size()", `is`(1))
                jsonPath("$.screensaver.selections[0].folderId", `is`(folderId.toString()))
                jsonPath("$.screensaver.selections[0].takeCount", `is`(7))
                jsonPath("$.widgets.size()", `is`(1))
                jsonPath("$.widgets[0].geometry", `is`("SQUARE"))
                jsonPath("$.widgets[0].position", `is`(1))
                jsonPath("$.widgets[0].type", `is`("updated"))
                jsonPath("$.widgets[0].filter", `is`("category:updated"))
                jsonPath("$.contentPages.size()", `is`(1))
                jsonPath("$.contentPages[0].type", `is`("HELP"))
                jsonPath("$.contentPages[0].pageTranslations.size()", `is`(2))
                jsonPath("$.contentPages[0].pageTranslations[0].language", `is`("EN"))
                jsonPath("$.contentPages[0].pageTranslations[0].title", `is`("Updated Help"))
            }
    }

    @Test
    fun `should get content pages for stele configuration`() {
        mockMvc.get("/v1/stele-configurations/$configId/content-pages")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$", hasSize<Any>(1))
                jsonPath("$[0].id", notNullValue())
                jsonPath("$[0].type", `is`("HELP"))
                jsonPath("$[0].position", `is`(0))
                jsonPath("$[0].pageTranslations", hasSize<Any>(2))
                jsonPath("$[0].pageTranslations[0].language", `is`("EN"))
                jsonPath("$[0].pageTranslations[0].title", `is`("Help"))
            }
    }

    @Test
    fun `should filter content pages by type`() {
        mockMvc.get("/v1/stele-configurations/$configId/content-pages") {
            param("type", "HELP")
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$", hasSize<Any>(1))
                jsonPath("$[0].type", `is`("HELP"))
            }

        mockMvc.get("/v1/stele-configurations/$configId/content-pages") {
            param("type", "INFO")
        }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$", hasSize<Any>(0))
            }
    }

    @Test
    fun `should delete stele configuration`() {
        mockMvc.delete("/v1/stele-configurations/$configId")
            .andExpect { status { isNoContent() } }
    }

    @Test
    fun `should get screensaver playlist`() {
        data.slides(folderId = folderId, count = 3)

        mockMvc.get("/v1/stele-configurations/$configId/screensaver")
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.slideDurationSeconds", notNullValue()) }
            .andExpect { jsonPath("$.slides", not(empty<Any>())) }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid creating stele configuration without write permission`() {
        val dto = data.createSteleConfigurationDto(folderId = folderId)

        mockMvc.post("/v1/stele-configurations") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }.andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid deleting stele configuration without write permission`() {
        mockMvc.delete("/v1/stele-configurations/$configId")
            .andExpect { status { isForbidden() } }
    }
}
