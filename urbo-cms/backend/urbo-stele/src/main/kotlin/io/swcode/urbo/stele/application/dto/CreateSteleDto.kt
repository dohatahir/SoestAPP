package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.stele.domain.Stele
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfiguration
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.util.*

data class CreateSteleDto(
    @field:NotBlank
    @field:Size(max = 100, message = "Name must be at most 100 characters.")
    val name: String,

    @field:NotNull
    @field:Valid
    val geolocation: GeoCoordinates,

    @field:NotNull
    val steleConfigurationId: UUID
) {
    fun toEntity(): Stele {
        return Stele(
            id = UUID.randomUUID(),
            name = name,
            geolocation = geolocation,
            steleConfiguration = SteleConfiguration()
        )
    }
}