package io.swcode.urbo.weather.application.dtos

data class CurrentWeatherView(
    val temperature: Double?,
    val status: WeatherStatus,
    val rainAmount: Double?,
    val humidity: Double?,
    val dewPoint: Double? = null,
    val pressure: Double? = null,
    val visibility: Double? = null,
    val solar: Double? = null,
    val sunshine: Double? = null,
    val windSpeed: Double? = null,
    val windGustSpeed: Double? = null,
    val windDirection: Int? = null,
    val windGustDirection: Int? = null,
    val cloudCover: Int? = null,
)

enum class WeatherStatus {
    CLEAR,
    PARTLY_CLOUDY,
    OVERCAST,
    FOG,
    LIGHT_RAIN,
    RAIN,
    HEAVY_RAIN,
    SLEET,
    SNOW,
    THUNDERSTORM,
    UNKNOWN,
}


