package io.swcode.urbo.cms.application.poi.dto

import io.swcode.urbo.cms.application.event.response.CoordinatesResponseDto
import io.swcode.urbo.cms.application.shared.AccessibilityDto
import io.swcode.urbo.cms.application.shared.category.MappedCategoryDto
import io.swcode.urbo.cms.application.shared.image.ImageDto
import io.swcode.urbo.cms.domain.model.poi.Poi
import io.swcode.urbo.cms.domain.model.poi.PoiType
import io.swcode.urbo.cms.search.meili.api.SearchIndexedDto
import java.time.Instant
import java.util.*

data class PoiResponseDto(
    val id: UUID,
    val name: String,
    val type: PoiType,
    val location: PoiLocationDto,
    val dateModified: Instant,
    val validFrom: Instant?,
    val validTo: Instant?,
    val url: String?,
    val contactPoint: PoiContactPointDto,
    val categories: List<MappedCategoryDto> = mutableListOf(),
    val description: String?,
    val copyright: String?,
    val image: ImageDto?,
    val accessibility: AccessibilityDto?,
    val polygon: GeoJsonPolygonDto? = null,
) : SearchIndexedDto {
    companion object {
        fun fromDomain(poi: Poi): PoiResponseDto {
            return PoiResponseDto(
                id = poi.id,
                name = poi.name,
                type = poi.type,
                location = PoiLocationDto(
                    street = poi.address?.street,
                    postalCode = poi.address?.postalCode,
                    city = poi.address?.city,
                    coordinates = CoordinatesResponseDto(
                        poi.coordinates.latitude,
                        poi.coordinates.longitude
                    )
                ),
                dateModified = poi.dateModified,
                validFrom = poi.validityPeriod?.from,
                validTo = poi.validityPeriod?.to,
                url = poi.url,
                contactPoint = PoiContactPointDto(
                    telephone = poi.contactPoint?.telephone ?: "",
                    email = poi.contactPoint?.email ?: "",
                    contactPerson = poi.contactPoint?.contactPerson ?: ""
                ),
                categories = poi.sourceCategories.map { MappedCategoryDto.of(it) },
                description = poi.description,
                copyright = poi.copyright,
                image = poi.image?.let {
                    ImageDto.fromEntity(it)
                },
                accessibility = AccessibilityDto.from(poi.accessibility),
                polygon = poi.geoJsonGeometry?.let { GeoJsonPolygonDto.fromDomain(it) }
            )
        }
    }
}

data class PoiLocationDto(
    val street: String?,
    val postalCode: String?,
    val city: String?,
    val coordinates: CoordinatesResponseDto
)

data class PoiContactPointDto(
    val telephone: String,
    val email: String,
    val contactPerson: String
)