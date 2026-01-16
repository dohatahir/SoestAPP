package io.swcode.urbo.weather.client

import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import com.fasterxml.jackson.annotation.JsonProperty
import io.swcode.urbo.weather.application.dtos.*
import java.time.LocalDate
import java.time.OffsetDateTime

data class CurrentWeatherRecord(

    @param:JsonProperty("temperature")
    val temperature: Double? = null,

    @param:JsonProperty("condition")
    val condition: String? = null,

    @param:JsonProperty("precipitation_10")
    val precipitation10: Double? = null,

    @param:JsonProperty("relative_humidity")
    val relativeHumidity: Double? = null,

    @param:JsonProperty("icon")
    val icon: String? = null,

    @param:JsonProperty("cloud_cover")
    val cloudCover: Int? = null,

    @param:JsonProperty("dew_point")
    val dewPoint: Double? = null,

    @param:JsonProperty("pressure_msl")
    val pressureMsl: Double? = null,

    @param:JsonProperty("visibility")
    val visibility: Double? = null,

    @param:JsonProperty("solar_10")
    val solar10: Double? = null,

    @param:JsonProperty("sunshine_30")
    val sunshine30: Double? = null,

    @param:JsonProperty("sunshine_60")
    val sunshine60: Double? = null,

    @param:JsonProperty("wind_speed_10")
    val windSpeed10: Double? = null,

    @param:JsonProperty("wind_gust_speed_10")
    val windGustSpeed10: Double? = null,

    @param:JsonProperty("wind_direction_10")
    val windDirection10: Int? = null,

    @param:JsonProperty("wind_gust_direction_10")
    val windGustDirection10: Int? = null,
)


@JsonIgnoreProperties(ignoreUnknown = true)
data class CurrentWeatherResponse(
    @param:JsonProperty("weather")
    val weather: CurrentWeatherRecord? = null,
) {
    fun toDomain(): CurrentWeatherView {
        val record = weather ?: return CurrentWeatherView(
            temperature = null,
            status = WeatherStatus.UNKNOWN,
            rainAmount = null,
            humidity = null,
            dewPoint = null,
            pressure = null,
            visibility = null,
            solar = null,
            sunshine = null,
            windSpeed = null,
            windGustSpeed = null,
            windDirection = null,
            windGustDirection = null,
            cloudCover = null,
        )

        val status = mapWeatherStatus(
            condition = record.condition,
            icon = record.icon,
            cloudCover = record.cloudCover
        )

        val sunshine = record.sunshine60 ?: record.sunshine30

        return CurrentWeatherView(
            temperature = record.temperature,
            status = status,
            rainAmount = record.precipitation10,
            humidity = record.relativeHumidity,
            dewPoint = record.dewPoint,
            pressure = record.pressureMsl,
            visibility = record.visibility,
            solar = record.solar10,
            sunshine = sunshine,
            windSpeed = record.windSpeed10,
            windGustSpeed = record.windGustSpeed10,
            windDirection = record.windDirection10,
            windGustDirection = record.windGustDirection10,
            cloudCover = record.cloudCover,
        )
    }
}


data class WeatherRecord(
    @param:JsonProperty("timestamp")
    val timestamp: String? = null,

    @param:JsonProperty("temperature")
    val temperature: Double? = null,

    @param:JsonProperty("precipitation")
    val precipitation: Double? = null,

    @param:JsonProperty("condition")
    val condition: String? = null,

    @param:JsonProperty("relative_humidity")
    val relativeHumidity: Double? = null,

    @param:JsonProperty("precipitation_probability")
    val precipitationProbability: Int? = null,

    @param:JsonProperty("precipitation_probability_6h")
    val precipitationProbability6h: Int? = null,

    @param:JsonProperty("icon")
    val icon: String? = null,

    @param:JsonProperty("cloud_cover")
    val cloudCover: Int? = null,

    @param:JsonProperty("dew_point")
    val dewPoint: Double? = null,

    @param:JsonProperty("pressure_msl")
    val pressureMsl: Double? = null,

    @param:JsonProperty("visibility")
    val visibility: Double? = null,

    @param:JsonProperty("solar")
    val solar: Double? = null,

    @param:JsonProperty("sunshine")
    val sunshine: Double? = null,

    @param:JsonProperty("wind_direction")
    val windDirection: Int? = null,

    @param:JsonProperty("wind_speed")
    val windSpeed: Double? = null,

    @param:JsonProperty("wind_gust_direction")
    val windGustDirection: Int? = null,

    @param:JsonProperty("wind_gust_speed")
    val windGustSpeed: Double? = null,
)

@JsonIgnoreProperties(ignoreUnknown = true)
data class WeatherResponse(
    @param:JsonProperty("weather")
    val weather: List<WeatherRecord> = emptyList(),
) {
    fun toDomain(days: Int): ForecastResponse {
        if (weather.isEmpty()) {
            return ForecastResponse(days = days, forecasts = emptyList())
        }

        val recordsGroupedByDay = weather.groupBy { (it.timestamp ?: "").take(10) }

        val forecasts = recordsGroupedByDay.entries
            .sortedBy { it.key }
            .mapNotNull { (dateString, dailyRecords) ->

                val parsedDate = dateString
                    .takeIf { it.isNotBlank() }
                    ?.let { runCatching { LocalDate.parse(it) }.getOrNull() }
                    ?: return@mapNotNull null

                val hourly = dailyRecords.mapNotNull { record ->
                    val ts = record.timestamp
                        ?.let { runCatching { OffsetDateTime.parse(it) }.getOrNull() }
                        ?: return@mapNotNull null

                    val status = mapWeatherStatus(
                        condition = record.condition,
                        icon = record.icon,
                        cloudCover = record.cloudCover,
                        precipitation = record.precipitation
                    )

                    HourlyForecast(
                        timestamp = ts,
                        temperature = record.temperature,
                        rainAmount = record.precipitation,
                        rainProbability = record.precipitationProbability,
                        rainProbability6h = record.precipitationProbability6h,
                        humidity = record.relativeHumidity,
                        dewPoint = record.dewPoint,
                        pressure = record.pressureMsl,
                        visibility = record.visibility,
                        solar = record.solar,
                        sunshine = record.sunshine,
                        windSpeed = record.windSpeed,
                        windGustSpeed = record.windGustSpeed,
                        windDirection = record.windDirection,
                        windGustDirection = record.windGustDirection,
                        cloudCover = record.cloudCover,
                        status = status,
                    )
                }

                val temperatures = dailyRecords.mapNotNull { it.temperature }
                val minTemperature = temperatures.minOrNull()
                val maxTemperature = temperatures.maxOrNull()

                val totalRain = dailyRecords.mapNotNull { it.precipitation }.sumOf { it }
                val highestRainProbability = dailyRecords
                    .mapNotNull { it.precipitationProbability }
                    .maxOrNull()

                val mostFrequentStatus = hourly
                    .map { it.status }
                    .groupingBy { it }
                    .eachCount()
                    .maxByOrNull { it.value }
                    ?.key ?: WeatherStatus.UNKNOWN

                DailyForecast(
                    date = parsedDate,
                    minTemperature = minTemperature,
                    maxTemperature = maxTemperature,
                    rainAmount = if (totalRain.isNaN()) null else totalRain,
                    rainProbability = highestRainProbability,
                    status = mostFrequentStatus,
                    hourly = hourly,
                )
            }

        return ForecastResponse(days = days, forecasts = forecasts)
    }
}


@JsonIgnoreProperties(ignoreUnknown = true)
data class BrightSkyLocation(
    @param:JsonProperty("name")
    val name: String? = null,

    @param:JsonProperty("district")
    val district: String? = null,

    @param:JsonProperty("state")
    val state: String? = null,
) {
    fun toDomain(): Location = Location(
        name = name,
        district = district,
        state = state,
    )
}

@JsonIgnoreProperties(ignoreUnknown = true)
data class BrightSkyAlert(
    @param:JsonProperty("status")
    val status: String? = null,

    @param:JsonProperty("effective")
    val effective: String? = null,

    @param:JsonProperty("onset")
    val onset: String? = null,

    @param:JsonProperty("expires")
    val expires: String? = null,

    @param:JsonProperty("urgency")
    val urgency: String? = null,

    @param:JsonProperty("severity")
    val severity: String? = null,

    @param:JsonProperty("certainty")
    val certainty: String? = null,

    @param:JsonProperty("headline_en")
    val headlineEn: String? = null,

    @param:JsonProperty("headline_de")
    val headlineDe: String? = null,

    @param:JsonProperty("description_en")
    val descriptionEn: String? = null,

    @param:JsonProperty("description_de")
    val descriptionDe: String? = null,

    @param:JsonProperty("instruction_en")
    val instructionEn: String? = null,

    @param:JsonProperty("instruction_de")
    val instructionDe: String? = null,
) {
    fun toDomain(): Alert = Alert(
        onset = onset,
        expires = expires,
        urgency = urgency,
        severity = severity,
        certainty = certainty,
        headlineEn = headlineEn,
        headlineDe = headlineDe,
        descriptionEn = descriptionEn,
        descriptionDe = descriptionDe,
        instructionEn = instructionEn,
        instructionDe = instructionDe,
    )
}

@JsonIgnoreProperties(ignoreUnknown = true)
data class BrightSkyAlertsResponse(
    @param:JsonProperty("alerts")
    val alerts: List<BrightSkyAlert> = emptyList(),

    @param:JsonProperty("location")
    val location: BrightSkyLocation? = null,
) {
    fun toDomain(): AlertsResponse = AlertsResponse(
        alerts = alerts.map { it.toDomain() },
        location = location?.toDomain(),
    )
}

private fun mapWeatherStatus(
    condition: String?,
    icon: String? = null,
    cloudCover: Int? = null,
    precipitation: Double? = null,
): WeatherStatus {

    val normalizedCondition = condition?.lowercase()

    val conditionBasedStatus = when (normalizedCondition) {
        "clear" -> WeatherStatus.CLEAR
        "partly-cloudy", "partly_cloudy" -> WeatherStatus.PARTLY_CLOUDY
        "cloudy", "overcast" -> WeatherStatus.OVERCAST
        "fog" -> WeatherStatus.FOG
        "light-rain", "light_rain", "drizzle" -> WeatherStatus.LIGHT_RAIN
        "rain" -> WeatherStatus.RAIN
        "heavy-rain", "heavy_rain" -> WeatherStatus.HEAVY_RAIN
        "sleet" -> WeatherStatus.SLEET
        "snow" -> WeatherStatus.SNOW
        "thunderstorm" -> WeatherStatus.THUNDERSTORM
        "dry" -> null
        else -> null
    }

    if (conditionBasedStatus != null) {
        return conditionBasedStatus
    }

    val normalizedIcon = icon?.lowercase()
    if (normalizedIcon != null) {
        return when {
            "clear" in normalizedIcon || "sunny" in normalizedIcon -> WeatherStatus.CLEAR
            "partly-cloudy" in normalizedIcon -> WeatherStatus.PARTLY_CLOUDY
            "cloudy" in normalizedIcon || "overcast" in normalizedIcon -> WeatherStatus.OVERCAST
            "fog" in normalizedIcon -> WeatherStatus.FOG
            "thunderstorm" in normalizedIcon -> WeatherStatus.THUNDERSTORM
            "snow" in normalizedIcon -> WeatherStatus.SNOW
            "sleet" in normalizedIcon -> WeatherStatus.SLEET
            "rain" in normalizedIcon || "shower" in normalizedIcon ->
                if ((precipitation ?: 0.0) > 5.0) WeatherStatus.HEAVY_RAIN else WeatherStatus.RAIN

            else -> WeatherStatus.UNKNOWN
        }
    }

    if (cloudCover != null) {
        return when {
            cloudCover < 30 -> WeatherStatus.CLEAR
            cloudCover < 70 -> WeatherStatus.PARTLY_CLOUDY
            else -> WeatherStatus.OVERCAST
        }
    }

    return WeatherStatus.UNKNOWN
}
