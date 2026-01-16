package io.swcode.urbo.stele.application

import io.swcode.urbo.stele.application.dto.CreateSlideDto
import io.swcode.urbo.stele.application.dto.CreateSlideFolderDto
import io.swcode.urbo.stele.application.dto.SlidesRequest
import io.swcode.urbo.stele.application.dto.UpdateSlideFolderDto
import io.swcode.urbo.stele.testutil.SteleTestDataProvider
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import org.hamcrest.Matchers.`is`
import org.hamcrest.Matchers.notNullValue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.delete
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post
import org.springframework.test.web.servlet.put
import java.util.UUID

@WithUserContext(permissions = [StelePermission.STELE_CONFIGURATION_WRITE])
@OpenApiValidation
class SlideFolderControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var data: SteleTestDataProvider

    private lateinit var folderId: UUID

    @BeforeEach
    fun setup() {
        folderId = data.folder(name = "News", description = "Breaking news slides").id
    }

    @Test
    fun `should create slide folder`() {
        val dto = CreateSlideFolderDto(name = "Events", description = "Event slides")

        mockMvc.post("/v1/slide-folders") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.id", notNullValue()) }
            .andExpect { jsonPath("$.name", `is`("Events")) }
            .andExpect { jsonPath("$.description", `is`("Event slides")) }
            .andExpect { jsonPath("$.slideCount", `is`(0)) }
    }

    @Test
    fun `should get slide folder by id`() {
        mockMvc.get("/v1/slide-folders/$folderId")
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.id", `is`(folderId.toString())) }
            .andExpect { jsonPath("$.name", `is`("News")) }
            .andExpect { jsonPath("$.slideCount", `is`(0)) }
    }

    @Test
    fun `should list slide folders`() {
        mockMvc.get("/v1/slide-folders?page=0&size=20")
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.content.size()", `is`(1)) }
            .andExpect { jsonPath("$.content[0].id", `is`(folderId.toString())) }
            .andExpect { jsonPath("$.content[0].name", `is`("News")) }
    }

    @Test
    fun `should update slide folder`() {
        val dto = UpdateSlideFolderDto(name = "News Updated", description = "Updated desc")

        mockMvc.put("/v1/slide-folders/$folderId") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.id", `is`(folderId.toString())) }
            .andExpect { jsonPath("$.name", `is`("News Updated")) }
            .andExpect { jsonPath("$.description", `is`("Updated desc")) }
    }

    @Test
    fun `should create slides (batch)`() {
        val body = SlidesRequest(
            slides = listOf(
                CreateSlideDto("https://example.com/img1.jpg", "image/jpeg", "img1.jpg"),
                CreateSlideDto("https://example.com/img2.jpg", "image/jpeg", "img2.jpg")
            )
        )

        mockMvc.post("/v1/slide-folders/$folderId/slides") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(body)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.length()", `is`(2)) }
            .andExpect { jsonPath("$[0].id", notNullValue()) }
            .andExpect { jsonPath("$[0].url", `is`("https://example.com/img1.jpg")) }
            .andExpect { jsonPath("$[0].mediaType", `is`("image/jpeg")) }
            .andExpect { jsonPath("$[0].mediaFilename", `is`("img1.jpg")) }
    }

    @Test
    fun `should list slides in folder`() {
        data.slides(folderId = folderId, count = 1, baseName = "one")

        mockMvc.get("/v1/slide-folders/$folderId/slides?page=0&size=10")
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.content.size()", `is`(1)) }
            .andExpect { jsonPath("$.content[0].url", `is`("https://example.com/one1.jpg")) }
            .andExpect { jsonPath("$.content[0].mediaType", `is`("image/jpeg")) }
            .andExpect { jsonPath("$.content[0].mediaFilename", `is`("one1.jpg")) }
    }

    @Test
    fun `should reorder slides endpoint`() {
        val ids = data.slides(folderId = folderId, count = 3, baseName = "r")
        val newOrder = mapOf("slideIds" to listOf(ids[2], ids[0], ids[1]))

        mockMvc.put("/v1/slide-folders/$folderId/slides") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(newOrder)
        }.andExpect { status { isNoContent() } }
    }

    @Test
    fun `should delete slide from folder`() {
        val slideId = data.slides(folderId = folderId, count = 1, baseName = "del").first()

        mockMvc.delete("/v1/slide-folders/$folderId/slides/$slideId")
            .andExpect { status { isNoContent() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid deleting slide from folder`() {
        val slideId = data.slides(folderId = folderId, count = 1, baseName = "del").first()

        mockMvc.delete("/v1/slide-folders/$folderId/slides/$slideId")
            .andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid creating slide folder without permission`() {
        val dto = CreateSlideFolderDto(name = "NoPerm", description = null)

        mockMvc.post("/v1/slide-folders") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }.andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid updating slide folder without permission`() {
        val dto = UpdateSlideFolderDto(name = "NoPerm", description = "x")

        mockMvc.put("/v1/slide-folders/$folderId") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }.andExpect { status { isForbidden() } }
    }

    @Test
    fun `should delete slide folder`() {
        mockMvc.delete("/v1/slide-folders/$folderId")
            .andExpect { status { isNoContent() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid deleting slide folder without permission`() {
        mockMvc.delete("/v1/slide-folders/$folderId")
            .andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid creating slides without permission`() {
        val body = SlidesRequest(
            slides = listOf(
                CreateSlideDto("https://example.com/np.jpg", "image/jpeg", "np.jpg")
            )
        )

        mockMvc.post("/v1/slide-folders/$folderId/slides") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(body)
            accept = MediaType.APPLICATION_JSON
        }.andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid deleting a slide without permission`() {
        val slideId = data.slides(folderId = folderId, count = 1, baseName = "perm").first()

        mockMvc.delete("/v1/slide-folders/$folderId/slides/$slideId")
            .andExpect { status { isForbidden() } }
    }
}
