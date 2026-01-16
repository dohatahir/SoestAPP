package io.swcode.urbo.cms.application.news

import io.swcode.urbo.cms.WithUserContext
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.CorePermission
import org.hamcrest.Matchers.*
import org.junit.jupiter.api.Test
import org.springframework.test.web.servlet.*

@WithUserContext(permissions = [CorePermission.NEWS_WRITE, CorePermission.NEWS_DELETE])
class NewsControllerValidationTest : BaseControllerTest() {

    @Test
    fun `should validate sources are within required size`() {
        val validSource = "ValidSource"
        val invalidSource = "x".repeat(51)

        mockMvc.get("/v1/news?sources=$validSource")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.content", hasSize<Any>(0))
            }

        mockMvc.get("/v1/news?sources=$invalidSource")
            .andExpect { status { isBadRequest() } }
    }

    @Test
    fun `should ensure sources are not blank`() {
        val blankSource = " "

        mockMvc.get("/v1/news?sources=$blankSource")
            .andExpect { status { isBadRequest() } }
    }

    @Test
    fun `should validate keyword length does not exceed maximum`() {
        val validKeyword = "Spring"
        val invalidKeyword = "x".repeat(101)

        mockMvc.get("/v1/news/search?keyword=$validKeyword")
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.content", hasSize<Any>(0))
            }

        mockMvc.get("/v1/news/search?keyword=$invalidKeyword")
            .andExpect { status { isBadRequest() } }
    }
}
