package io.swcode.urbo.cms.application.citizenService

import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.WithUserContext
import io.swcode.urbo.cms.domain.model.citizenService.CitizenServiceService
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.test.web.servlet.patch
import testUtil.createCitizenService

class CitizenControllerSecurityTest : BaseControllerTest() {

    @Autowired
    private lateinit var citizenServiceService: CitizenServiceService

    @Test
    @WithUserContext
    fun `should not update citizen service visibility`() {

        val citizenService = createCitizenService().copy(
            visible = false
        )
        citizenServiceService.save(citizenService)

        mockMvc
            .patch("/v1/citizenServices/{id}/visibility?visible=true", citizenService.id)
            .andExpect {
                status { isForbidden() }
            }
    }
}
