package io.swcode.urbo.cms.application.poi.dto

import io.swcode.urbo.cms.application.news.dto.ImagePushRequest
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.cms.domain.model.poi.Poi
import io.swcode.urbo.cms.domain.model.poi.PoiType
import io.swcode.urbo.cms.domain.model.shared.Accessibility
import io.swcode.urbo.cms.domain.model.shared.AccessibilityLevel
import io.swcode.urbo.cms.domain.model.shared.Address
import io.swcode.urbo.cms.domain.model.shared.ContactPoint
import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.cms.domain.model.shared.ValidityPeriod
import jakarta.validation.Valid
import jakarta.validation.constraints.DecimalMax
import jakarta.validation.constraints.DecimalMin
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import org.hibernate.validator.constraints.URL
import java.time.Instant

data class PoiPushIntegrationRequest(
    val visible: Boolean = true,

    @field:NotBlank(message = "External ID is required")
    @field:Size(max = 100, message = "External ID must be at most 100 characters")
    val externalId: String,

    @field:NotBlank(message = "Name is required")
    @field:Size(max = 200, message = "Name must be at most 200 characters")
    val name: String,

    @field:Valid
    val address: AddressPushRequest?,

    @field:Valid
    val contactPoint: ContactPointPushRequest,

    @field:Valid
    val coordinates: GeoCoordinatesPushRequest,

    @field:Valid
    val polygon: GeoJsonPolygonDto? = null,

    val type: PoiType = PoiType.NORMAL,

    val dateModified: Instant = Instant.now(),

    val validFrom: Instant? = null,

    val validTo: Instant? = null,

    @field:URL(message = "URL must be a valid URL")
    @field:Size(max = 2000, message = "URL must be at most 2000 characters")
    val url: String? = null,

    @field:NotBlank(message = "API source is required")
    @field:Size(max = 100, message = "API source must be at most 100 characters")
    val apiSource: String,

    val sourceCategories: List<String> = emptyList(),

    @field:Size(max = 3000, message = "Description source must be at most 3000 characters")
    val description: String? = null,
    @field:Size(max = 1000, message = "Copyright source must be at most 1000 characters")
    val copyright: String? = null,
    @field:Valid
    val accessibility: AccessibilityPushRequest? = null,
    @field:Valid
    val image: ImagePushRequest? = null,
    ) {
    fun toDomain(): Poi = Poi.create(
        visible = visible,
        externalId = externalId,
        name = name,
        type = type,
        address = address?.toDomain(),
        contactPoint = contactPoint.toDomain(),
        coordinates = coordinates.toDomain(),
        geoJsonGeometry = polygon?.toDomain(),
        dateModified = dateModified,
        url = url,
        validityPeriod = validFrom?.let { from -> ValidityPeriod(from = from, to = validTo) },
        sourceCategories = sourceCategories
            .map { name ->
                SourceCategory(
                    name = name,
                    type = CategoryType.POIS,
                    apiSource = apiSource
                )
            }
            .toMutableList(),
        description = description,
        copyright = copyright,
        accessibility = accessibility?.toAAccessibility() ?: Accessibility(AccessibilityLevel.NOT_ACCESSIBLE, null),
        image = image?.toDomain(),
    )
}

data class AddressPushRequest(
    @field:NotBlank(message = "Street is required")
    @field:Size(max = 200, message = "Street must be at most 200 characters")
    val street: String,

    @field:NotBlank(message = "Postal code is required")
    @field:Size(max = 20, message = "Postal code must be at most 20 characters")
    val postalCode: String,

    @field:NotBlank(message = "City is required")
    @field:Size(max = 100, message = "City must be at most 100 characters")
    val city: String
) {
    fun toDomain(): Address = Address(
        street = street,
        postalCode = postalCode,
        city = city
    )
}

data class ContactPointPushRequest(
    @field:Size(max = 50, message = "Telephone must be at most 50 characters")
    val telephone: String?,

    @field:Email(message = "Email must be a valid email address")
    @field:Size(max = 100, message = "Email must be at most 100 characters")
    val email: String?,

    @field:Size(max = 100, message = "Contact person must be at most 100 characters")
    val contactPerson: String?
) {
    fun toDomain(): ContactPoint = ContactPoint(
        telephone = telephone,
        email = email,
        contactPerson = contactPerson
    )
}

data class GeoCoordinatesPushRequest(
    @field:DecimalMin(value = "-90.0", message = "Latitude must be greater than or equal to -90")
    @field:DecimalMax(value = "90.0", message = "Latitude must be less than or equal to 90")
    val latitude: Double,

    @field:DecimalMin(value = "-180.0", message = "Longitude must be greater than or equal to -180")
    @field:DecimalMax(value = "180.0", message = "Longitude must be less than or equal to 180")
    val longitude: Double
) {
    fun toDomain(): GeoCoordinates = GeoCoordinates(
        latitude = latitude,
        longitude = longitude
    )
}

data class AccessibilityPushRequest(
    @field:Size(max = 256, message = "Level must be at most 256 characters")
    val level: String?,
    @field:Size(max = 1000, message = "Info must be at most 1000 characters")
    val info: String?,
) {
    fun toAAccessibility(): Accessibility {
        return Accessibility(
            level?.let { AccessibilityLevel.valueOf(it) } ?: AccessibilityLevel.NOT_ACCESSIBLE,
            info
        )
    }
}