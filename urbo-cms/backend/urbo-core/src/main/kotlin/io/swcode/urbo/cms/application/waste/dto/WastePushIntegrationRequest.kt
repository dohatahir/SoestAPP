package io.swcode.urbo.cms.application.waste.dto

import io.swcode.urbo.cms.domain.model.waste.WasteCollectionDate
import io.swcode.urbo.cms.domain.model.waste.WasteCollectionLocation
import io.swcode.urbo.cms.domain.model.waste.WasteType
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.UUID

data class WastePushIntegrationRequest(
    val visible: Boolean = true,

    @field:NotBlank(message = "Waste ID is required")
    @field:Size(max = 100, message = "Waste ID must be at most 100 characters")
    val wasteId: String,

    @field:NotBlank(message = "City is required")
    @field:Size(max = 100, message = "City must be at most 100 characters")
    val city: String,

    @field:NotBlank(message = "Street is required")
    @field:Size(max = 200, message = "Street must be at most 200 characters")
    val street: String,

    @field:Valid
    val collectionDates: List<WasteDatePushRequest> = emptyList()
) {
    fun toDomain(): WasteCollectionLocation {
        val wasteLocation = WasteCollectionLocation(
            id = UUID.randomUUID(),
            visible = visible,
            wasteId = wasteId,
            city = city,
            street = street
        )

        val dates = collectionDates.map { dateRequest ->
            WasteCollectionDate(
                id = UUID.randomUUID(),
                date = dateRequest.date,
                wasteType = dateRequest.wasteType,
                wasteCollectionLocation = wasteLocation
            )
        }

        wasteLocation.wasteCollectionDates = dates.toMutableList()
        return wasteLocation
    }
}

data class WasteDatePushRequest(
    @field:NotNull(message = "Date is required")
    val date: Instant,

    @field:NotNull(message = "Waste type is required")
    val wasteType: WasteType
)
