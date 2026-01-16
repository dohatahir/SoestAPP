package io.swcode.urbo.cms.adapter.poi

import de.hypertegrity.orion.dto.PoiOrionDto
import io.swcode.urbo.cms.domain.model.category.CategoryService
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.poi.GeoJsonGeometry
import io.swcode.urbo.cms.domain.model.poi.Poi
import io.swcode.urbo.cms.domain.model.shared.Address
import io.swcode.urbo.cms.domain.model.shared.ContactPoint
import io.swcode.urbo.cms.domain.model.shared.ValidityPeriod
import io.swcode.urbo.common.shared.GeoCoordinates
import org.springframework.stereotype.Component

@Component
class OrionPoiAssembler(private val categoryService: CategoryService) {
    fun toEntity(dtos: List<PoiOrionDto>): List<Poi> {
        return dtos.map {
            Poi.create(
                visible = true,
                externalId = it.id,
                name = it.name,
                contactPoint = ContactPoint(
                    it.contactPoint.telephone,
                    it.contactPoint.email,
                    it.contactPoint.contactPerson
                ),
                address = Address(it.address.streetAddress, "59494", "Soest"),
                sourceCategories = categoryService.findOrCreateSourceCategories(
                    it.category,
                    CategoryType.POIS,
                    it.sourceApi
                ),
                coordinates = GeoCoordinates(it.location.coordinates[1], it.location.coordinates[0]),
                dateModified = it.dateModified,
                url = it.additionalInfoURL,
                geoJsonGeometry = it.polygon?.let { poly ->
                    GeoJsonGeometry(
                        coordinates = poly.coordinates.map { ring ->
                            ring.map { pos ->
                                GeoCoordinates(longitude = pos[0], latitude = pos[1])
                            }
                        }
                    )
                },
                validityPeriod = it.validFrom?.let { from ->
                    ValidityPeriod(from = from, to = it.validTo)
                },
            )
        }
    }
}