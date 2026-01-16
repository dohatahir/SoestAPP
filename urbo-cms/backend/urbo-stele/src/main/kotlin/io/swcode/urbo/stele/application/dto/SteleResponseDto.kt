package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.cms.search.meili.api.SearchIndexedDto
import io.swcode.urbo.stele.domain.Stele
import java.util.UUID

data class SteleResponseDto(
    val id: UUID,
    val name: String,
    val geolocation: GeoCoordinates,
    val steleConfigurationId: UUID,
) : SearchIndexedDto {
    companion object {
        fun fromEntity(stele: Stele): SteleResponseDto {
            return SteleResponseDto(
                id = stele.id,
                name = stele.name,
                geolocation = stele.geolocation,
                steleConfigurationId = stele.steleConfiguration.id
            )
        }
    }
}
