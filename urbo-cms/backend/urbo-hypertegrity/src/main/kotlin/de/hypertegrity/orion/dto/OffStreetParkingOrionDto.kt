package de.hypertegrity.orion.dto

import com.fasterxml.jackson.annotation.JsonProperty
import java.time.LocalDateTime

data class OffStreetParkingOrionDto(
    val id: String,
    val address: ParkingAddressOrionDto,
    val displayName: String,
    val parkingType: OrionParkingType,
    val location: ParkingLocationOrionDto,
    val availableSpotNumber: Int?,
    val name: String,
    val barrierFreeTotalSpotNumber: Int? = null,
    val occupancyModified: LocalDateTime?,
    val status: List<ParkingStateOrionDto>,
    val openingHoursSpecification: List<OpeningHoursSpecificationOrionDto>,
    val totalSpotNumber: Int?,
    val maximumAllowedHeight: String?,
    val priceDescription: ParkingDescription?,
    val description: ParkingDescription?,
)

data class ParkingLocationOrionDto(
    val coordinates: Array<Double>,
)

enum class OrionParkingType {
    GARAGE,
    PARKING_HOUSE,
    UNDERGROUND,
    PARKING_SPOT
}

data class ParkingAddressOrionDto(
    val addressCounty: String,
    val addressLocality: String,
    val addressRegion: String,
    val postalCode: String,
    val streetAddress: String,
    val streetNr: String?,
)

data class OpeningHoursSpecificationOrionDto(
    val dayOfWeek: List<String>,
    val opens: String,
    val closes: String
)

data class ParkingDescription(
    @field:JsonProperty("DE") val de: String,
    @field:JsonProperty("EN") val en: String
)

enum class ParkingStateOrionDto {
    open,
    closed,
    disturbance,
    unknown
}
