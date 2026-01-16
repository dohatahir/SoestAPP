package io.swcode.urbo.cms.infrastructure.search.index

import io.swcode.urbo.cms.WithUserContext
import io.swcode.urbo.cms.application.CorePermission
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import org.hamcrest.CoreMatchers.`is`
import org.junit.jupiter.api.Test
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.put


class SearchReindexControllerTest : BaseControllerTest() {

    @Test
    @OpenApiValidation
    @WithUserContext(permissions = [CorePermission.SEARCH_REINDEX])
    fun `should get search index entity names`() {
        mockMvc.get("/v1/search-index")
            .andExpect {
                status { isOk() }
                jsonPath("$.entityNames.size()", `is`(5))
                jsonPath("$.entityNames[0]", `is`("CitizenService"))
                jsonPath("$.entityNames[1]", `is`("EventOccurrence"))
                jsonPath("$.entityNames[2]", `is`("News"))
                jsonPath("$.entityNames[3]", `is`("Poi"))
            }
    }

    @Test
    @OpenApiValidation
    @WithUserContext(permissions = [CorePermission.SEARCH_REINDEX])
    fun `should reindex all entities when entity names list is empty`() {
        val request = SearchReindexRequestDto(emptyList())

        mockMvc.put("/v1/search-index") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(request)
        }.andExpect {
            status { isAccepted() }
        }
    }

    @Test
    @OpenApiValidation
    @WithUserContext(permissions = [CorePermission.SEARCH_REINDEX])
    fun `should reindex specific entities when entity names are provided`() {
        val request = SearchReindexRequestDto(listOf("News", "EventOccurrence"))

        mockMvc.put("/v1/search-index") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(request)
        }.andExpect {
            status { isAccepted() }
        }
    }

    @Test
    @WithUserContext
    fun `should forbid access to get search index entity names without admin permission`() {
        mockMvc.get("/v1/search-index").andExpect { status { isForbidden() } }
    }

    @Test
    @WithUserContext
    fun `should forbid access to reindex without admin permission`() {
        val request = SearchReindexRequestDto(emptyList())

        mockMvc.put("/v1/search-index") {
            contentType = MediaType.APPLICATION_JSON
            content = objectMapper.writeValueAsString(request)
        }.andExpect {
            status { isForbidden() }
        }
    }
}
