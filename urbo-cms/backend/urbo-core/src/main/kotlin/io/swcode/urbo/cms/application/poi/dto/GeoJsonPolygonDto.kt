package io.swcode.urbo.cms.application.poi.dto

import io.swcode.urbo.cms.domain.model.poi.GeoJsonGeometry
import io.swcode.urbo.cms.domain.model.poi.GeometryType
import io.swcode.urbo.common.shared.GeoCoordinates
import jakarta.validation.Valid
import jakarta.validation.constraints.DecimalMax
import jakarta.validation.constraints.DecimalMin
import jakarta.validation.constraints.Size

data class GeoJsonPolygonDto(
    val type: GeometryType,

    @field:Size(min = 1, message = "Polygon must have at least one ring")
    val coordinates: List<@Valid List<@Valid PositionDto>>
) {
    fun toDomain(): GeoJsonGeometry =
        GeoJsonGeometry(
            coordinates = coordinates.map { ring ->
                ring.map { it.toDomain() }
            }
        )

    companion object {
        fun fromDomain(geoJsonGeometry: GeoJsonGeometry): GeoJsonPolygonDto =
            GeoJsonPolygonDto(
                type = geoJsonGeometry.type,
                coordinates = geoJsonGeometry.coordinates.map { ring ->
                    ring.map { PositionDto.fromDomain(it) }
                }
            )
    }
}

data class PositionDto(
    @field:DecimalMin(value = "-180.0", message = "Longitude must be >= -180")
    @field:DecimalMax(value = "180.0", message = "Longitude must be <= 180")
    val lon: Double,

    @field:DecimalMin(value = "-90.0", message = "Latitude must be >= -90")
    @field:DecimalMax(value = "90.0", message = "Latitude must be <= 90")
    val lat: Double
) {
    fun toDomain(): GeoCoordinates =
        GeoCoordinates(
            longitude = lon,
            latitude = lat
        )

    companion object {
        fun fromDomain(position: GeoCoordinates): PositionDto =
            PositionDto(
                lon = position.longitude,
                lat = position.latitude
            )
    }
}
