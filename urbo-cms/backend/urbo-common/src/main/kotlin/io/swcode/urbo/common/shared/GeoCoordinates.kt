package io.swcode.urbo.common.shared

import jakarta.persistence.Embeddable

@Embeddable
data class GeoCoordinates(
    val latitude: Double,
    val longitude: Double,
)
