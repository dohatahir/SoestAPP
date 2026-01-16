package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.stele.domain.Stele
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfiguration
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.util.UUID

data class UpdateSteleDto(
    @field:NotBlank
    @field:Size(max = 100, message = "Name must be at most 100 characters.")
    val name: String,

    @field:NotNull
    val geolocation: GeoCoordinates,

    @field:NotNull
    val steleConfigurationId: UUID
) {
    fun toEntity(id: UUID): Stele {
        return Stele(
            id = id,
            name = name,
            geolocation = geolocation,
            steleConfiguration = SteleConfiguration()
        )
    }
}