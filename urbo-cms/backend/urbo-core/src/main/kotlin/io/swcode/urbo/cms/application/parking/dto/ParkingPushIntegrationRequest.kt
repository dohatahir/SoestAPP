package io.swcode.urbo.cms.application.parking.dto

import io.swcode.urbo.cms.application.shared.image.localization.LocalizationDto
import io.swcode.urbo.cms.domain.model.parking.*
import io.swcode.urbo.common.shared.Localization
import io.swcode.urbo.cms.domain.model.shared.Address
import io.swcode.urbo.common.shared.GeoCoordinates
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalTime
import java.util.*

data class ParkingPushIntegrationRequest(
    @field:NotBlank
    val externalId: String,

    @field:NotBlank
    val name: String,

    @field:NotBlank
    val displayName: String,

    val status: ParkingStatus,

    val parkingType: ParkingType,

    @field:Valid
    val location: ParkingLocationRequest,

    @field:Valid
    val capacity: ParkingCapacityRequest? = null,

    val maximumAllowedHeight: String? = null,

    @field:Valid
    val description: List<LocalizationDto> = emptyList(),

    @field:Valid
    val priceDescription: List<LocalizationDto> = emptyList(),

    val accessibleTotalSpots: Int? = null,

    val openingTimes: Map<DayOfWeek, OpeningHoursRequest> = emptyMap(),
) {
    fun toDomain(): ParkingArea = ParkingArea(
        id = UUID.randomUUID(),
        externalId = externalId,
        status = status,
        parkingType = parkingType,
        name = name,
        displayName = displayName,
        accessibleTotalSpots = accessibleTotalSpots,
        location = location.toDomain(),
        capacity = capacity?.toDomain(),
        maximumAllowedHeight = maximumAllowedHeight,
        description = description.map { Localization(it.value, it.language) }.toMutableList(),
        priceDescription = priceDescription.map { Localization(it.value, it.language) }.toMutableList(),
        openingTimes = openingTimes.mapValues { ParkingOpeningHours(from = it.value.from, to = it.value.to) },
    )
}

data class ParkingLocationRequest(
    @field:NotBlank val street: String,
    @field:NotBlank val postalCode: String,
    @field:NotBlank val city: String,
    val latitude: Double,
    val longitude: Double,
) {
    fun toDomain(): ParkingLocation = ParkingLocation(
        address = Address(street = street, postalCode = postalCode, city = city),
        coordinates = GeoCoordinates(latitude = latitude, longitude = longitude)
    )
}

data class ParkingCapacityRequest(
    val total: Int,
    val remaining: Int,
    val modifiedAt: Instant = Instant.now(),
) {
    fun toDomain(): ParkingCapacity = ParkingCapacity(total = total, remaining = remaining, modifiedAt = modifiedAt)
}

data class OpeningHoursRequest(
    val from: LocalTime,
    val to: LocalTime,
)