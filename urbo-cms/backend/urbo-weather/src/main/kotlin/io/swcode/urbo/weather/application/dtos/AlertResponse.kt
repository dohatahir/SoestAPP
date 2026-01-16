package io.swcode.urbo.weather.application.dtos

data class AlertsResponse(
    val alerts: List<Alert> = emptyList(),
    val location: Location? = null,
)

data class Alert(
    val onset: String? = null,
    val expires: String? = null,
    val urgency: String? = null,
    val severity: String? = null,
    val certainty: String? = null,
    val headlineEn: String? = null,
    val headlineDe: String? = null,
    val descriptionEn: String? = null,
    val descriptionDe: String? = null,
    val instructionEn: String? = null,
    val instructionDe: String? = null,
)

data class Location(
    val name: String? = null,
    val district: String? = null,
    val state: String? = null,
)

