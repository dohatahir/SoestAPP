package io.swcode.urbo.cms.adapter.parking

import de.hypertegrity.orion.client.OffStreetParkingClient
import de.hypertegrity.orion.dto.OffStreetParkingOrionDto
import de.hypertegrity.orion.dto.OpeningHoursSpecificationOrionDto
import de.hypertegrity.orion.dto.OrionParkingType
import io.swcode.urbo.cms.application.parking.ParkingAdapter
import io.swcode.urbo.cms.domain.model.parking.*
import io.swcode.urbo.cms.domain.model.shared.Address
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.common.shared.Localization
import io.swcode.urbo.common.date.toBerlinInstant
import io.swcode.urbo.common.shared.GeoCoordinates
import org.springframework.stereotype.Component
import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalTime
import java.util.*

@Component
class HypertegrityParkingAdapter(
    private val parkingClient: OffStreetParkingClient,
) : ParkingAdapter {
    override fun getParkingAreas(): List<ParkingArea> {
        return toEntity(parkingClient.getAllParkingAreas())
    }
}

internal fun toEntity(parkingAreaDtos: List<OffStreetParkingOrionDto>): List<ParkingArea> {
    return parkingAreaDtos.map { parking ->
        ParkingArea(
            id = UUID.randomUUID(),
            externalId = parking.id,
            name = parking.name,
            location = ParkingLocation(
                address = Address(
                    street = listOfNotNull(parking.address.streetAddress, parking.address.streetNr).joinToString(" "),
                    postalCode = parking.address.postalCode,
                    city = parking.address.addressLocality
                ),
                coordinates = GeoCoordinates(
                    longitude = parking.location.coordinates[0],
                    latitude = parking.location.coordinates[1]
                ),
            ),
            capacity = createParkingCapacity(
                parking.totalSpotNumber,
                parking.availableSpotNumber,
                parking.occupancyModified?.toBerlinInstant()
            ),
            openingTimes = mapOpeningHours(parking.openingHoursSpecification),
            status = parking.status[0].toString().let { status ->
                when (status) {
                    "open" -> ParkingStatus.OPEN
                    "closed" -> ParkingStatus.CLOSED
                    "disturbance" -> ParkingStatus.DISTURBANCE
                    "unknown" -> ParkingStatus.UNKNOWN
                    else -> throw IllegalArgumentException("Unknown status: $status")
                }
            },
            accessibleTotalSpots = parking.barrierFreeTotalSpotNumber,
            maximumAllowedHeight = parking.maximumAllowedHeight,
            displayName = parking.displayName,
            parkingType = when (parking.parkingType) {
                OrionParkingType.GARAGE -> ParkingType.GARAGE
                OrionParkingType.PARKING_HOUSE -> ParkingType.PARKING_HOUSE
                OrionParkingType.UNDERGROUND -> ParkingType.UNDERGROUND
                OrionParkingType.PARKING_SPOT -> ParkingType.PARKING_SPOT
            },
            description = parking.description?.let { description ->
                mutableListOf(
                    Localization(description.de, Language.DE),
                    Localization(description.en, Language.EN)
                )
            } ?: mutableListOf(),
            priceDescription = parking.priceDescription?.let {
                mutableListOf(
                    Localization(it.de, Language.DE),
                    Localization(it.en, Language.EN)
                )
            } ?: mutableListOf(),
        )
    }
}

private fun mapOpeningHours(openingHoursSpecifications: List<OpeningHoursSpecificationOrionDto>): Map<DayOfWeek, ParkingOpeningHours> {
    val openingTimes = mutableMapOf<DayOfWeek, ParkingOpeningHours>()

    openingHoursSpecifications.forEach { hours ->
        hours.dayOfWeek.map { day ->
            when (day) {
                "Mo" -> DayOfWeek.MONDAY
                "Tu" -> DayOfWeek.TUESDAY
                "We" -> DayOfWeek.WEDNESDAY
                "Th" -> DayOfWeek.THURSDAY
                "Fr" -> DayOfWeek.FRIDAY
                "Sa" -> DayOfWeek.SATURDAY
                "Su" -> DayOfWeek.SUNDAY
                else -> throw IllegalArgumentException("Invalid day of week: $day")
            }.also { dayOfWeek ->
                openingTimes[dayOfWeek] = ParkingOpeningHours(LocalTime.parse(hours.opens), LocalTime.parse(hours.closes))
            }
        }
    }

    return openingTimes
}

private fun createParkingCapacity(
    total: Int?,
    remaining: Int?,
    modifiedAt: Instant?
): ParkingCapacity? {
    return if (total != null && remaining != null && modifiedAt != null) {
        ParkingCapacity(total, remaining, modifiedAt)
    } else {
        null
    }
}


