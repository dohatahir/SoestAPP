package io.swcode.urbo.cms.application.parking

import io.kotest.matchers.shouldBe
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.cms.application.parking.dto.ParkingLocationRequest
import io.swcode.urbo.cms.application.parking.dto.ParkingPushIntegrationRequest
import io.swcode.urbo.cms.application.parking.dto.OpeningHoursRequest
import io.swcode.urbo.cms.application.shared.image.localization.LocalizationDto
import io.swcode.urbo.cms.domain.model.parking.*
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.post
import java.time.DayOfWeek
import java.time.LocalTime

class ParkingPushIntegrationControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var parkingAreaRepository: ParkingAreaRepository

    @Test
    @WithMockUser(roles = ["PUSH_INTEGRATION"])
    fun `should create a new ParkingArea via integration`() {
        val dto = ParkingPushIntegrationRequest(
            externalId = "ext-parking-1",
            name = "Central Parking",
            displayName = "Central Parking",
            status = ParkingStatus.OPEN,
            parkingType = ParkingType.PARKING_HOUSE,
            location = ParkingLocationRequest(
                street = "Main St 1",
                postalCode = "12345",
                city = "Test City",
                latitude = 10.0,
                longitude = 20.0
            ),
            description = listOf(LocalizationDto(value = "desc", language = io.swcode.urbo.common.shared.Language.EN)),
            priceDescription = listOf(LocalizationDto(value = "price", language = io.swcode.urbo.common.shared.Language.EN)),
            openingTimes = mapOf(
                DayOfWeek.MONDAY to OpeningHoursRequest(LocalTime.of(8,0), LocalTime.of(18,0))
            )
        )

        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/parking-areas") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }.andExpect { status { isOk() } }

        parkingAreaRepository.count() shouldBe 1
    }

    @Test
    @WithMockUser
    fun `should forbid when missing permission`() {
        val dto = ParkingPushIntegrationRequest(
            externalId = "no-perm",
            name = "No Perm",
            displayName = "No Perm",
            status = ParkingStatus.OPEN,
            parkingType = ParkingType.PARKING_HOUSE,
            location = ParkingLocationRequest(
                street = "s",
                postalCode = "p",
                city = "c",
                latitude = 0.0,
                longitude = 0.0
            )
        )
        val json = objectMapper.writeValueAsString(dto)

        mockMvc.post("/api/v1/integrations/parking-areas") {
            contentType = MediaType.APPLICATION_JSON
            content = json
        }.andExpect { status { isForbidden() } }
    }
}
