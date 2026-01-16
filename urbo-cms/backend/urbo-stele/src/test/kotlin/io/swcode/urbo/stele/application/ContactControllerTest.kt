package io.swcode.urbo.stele.application

import io.swcode.urbo.stele.application.dto.ContactRequestDto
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
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import java.util.UUID

@WithUserContext(permissions = [StelePermission.STELE_CONFIGURATION_WRITE])
class ContactControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var data: SteleTestDataProvider

    private lateinit var contactId: UUID

    @BeforeEach
    fun setup() {
        contactId = data.contact(
            name = "John Doe",
            number = "030-123456",
            mobileNumber = "0176-999999",
            email = "john@example.com",
            office = "Townhall",
            officeTimes = "Mon-Fri 09:00-17:00",
            description = "Front desk"
        ).id
    }

    @Test
    @OpenApiValidation
    @WithUserContext(permissions = [StelePermission.CONTACT_WRITE])
    fun `should create contact`() {
        val dto = ContactRequestDto(
            name = "Jane Doe",
            number = "030-111111",
            mobileNumber = null,
            email = "jane@example.com",
            office = "Office A",
            officeTimes = null,
            description = "Info point",
            shortDescription = "short desc",
        )

        mockMvc.post("/v1/contacts") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
        }
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.id", notNullValue()) }
            .andExpect { jsonPath("$.name", `is`("Jane Doe")) }
            .andExpect { jsonPath("$.number", `is`("030-111111")) }
            .andExpect { jsonPath("$.mobileNumber").doesNotExist() }
            .andExpect { jsonPath("$.email", `is`("jane@example.com")) }
            .andExpect { jsonPath("$.office", `is`("Office A")) }
            .andExpect { jsonPath("$.description", `is`("Info point")) }
            .andExpect { jsonPath("$.shortDescription", `is`("short desc")) }
    }

    @Test
    @OpenApiValidation
    fun `should get contact by id`() {
        mockMvc.get("/v1/contacts/$contactId")
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.id", `is`(contactId.toString())) }
            .andExpect { jsonPath("$.name", `is`("John Doe")) }
            .andExpect { jsonPath("$.number", `is`("030-123456")) }
            .andExpect { jsonPath("$.mobileNumber", `is`("0176-999999")) }
            .andExpect { jsonPath("$.email", `is`("john@example.com")) }
            .andExpect { jsonPath("$.office", `is`("Townhall")) }
            .andExpect { jsonPath("$.officeTimes", `is`("Mon-Fri 09:00-17:00")) }
            .andExpect { jsonPath("$.description", `is`("Front desk")) }
    }

    @Test
    @OpenApiValidation
    fun `should list contacts`() {
        mockMvc.get("/v1/contacts")
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.size()", `is`(1)) }
            .andExpect { jsonPath("$[0].id", `is`(contactId.toString())) }
            .andExpect { jsonPath("$[0].name", `is`("John Doe")) }
    }

    @Test
    @OpenApiValidation
    fun `should list contacts filtered by ids`() {
        val otherId = data.contact(name = "Other Person").id

        mockMvc.get("/v1/contacts?ids=$contactId&ids=$otherId")
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.size()", `is`(2)) }
            .andExpect { jsonPath("$[0].id", `is`(contactId.toString())) }
            .andExpect { jsonPath("$[1].id", `is`(otherId.toString())) }
    }

    @Test
    @OpenApiValidation
    @WithUserContext(permissions = [StelePermission.CONTACT_WRITE])
    fun `should update contact`() {
        val dto = ContactRequestDto(
            name = "John Doe Updated",
            number = null,
            mobileNumber = "0176-111111",
            email = null,
            office = "Service Desk",
            officeTimes = "Sat 10:00-12:00",
            description = "Updated description",
            shortDescription = "Updated short desc"
        )

        mockMvc.put("/v1/contacts/$contactId") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }
            .andExpect { status { isOk() } }
            .andExpect { jsonPath("$.id", `is`(contactId.toString())) }
            .andExpect { jsonPath("$.name", `is`("John Doe Updated")) }
            .andExpect { jsonPath("$.mobileNumber", `is`("0176-111111")) }
            .andExpect { jsonPath("$.office", `is`("Service Desk")) }
            .andExpect { jsonPath("$.officeTimes", `is`("Sat 10:00-12:00")) }
            .andExpect { jsonPath("$.description", `is`("Updated description")) }
            .andExpect { jsonPath("$.shortDescription", `is`("Updated short desc")) }
    }

    @Test
    @OpenApiValidation
    @WithUserContext(permissions = [StelePermission.CONTACT_WRITE])
    fun `should delete contact`() {
        mockMvc.delete("/v1/contacts/$contactId")
            .andExpect { status { isNoContent() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid creating contact without permission`() {
        val dto = ContactRequestDto(name = "NoPerm", shortDescription = "NoPerm")

        mockMvc.post("/v1/contacts") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }.andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid updating contact without permission`() {
        val dto = ContactRequestDto(name = "NoPerm", shortDescription = "NoPerm")

        mockMvc.put("/v1/contacts/$contactId") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(dto)
            accept = MediaType.APPLICATION_JSON
        }.andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext(permissions = [])
    fun `should forbid deleting contact without permission`() {
        mockMvc.delete("/v1/contacts/$contactId")
            .andExpect { status { isForbidden() } }
    }
}
