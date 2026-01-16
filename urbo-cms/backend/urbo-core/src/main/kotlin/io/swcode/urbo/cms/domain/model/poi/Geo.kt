package io.swcode.urbo.cms.domain.model.poi

import com.fasterxml.jackson.annotation.JsonCreator
import com.fasterxml.jackson.annotation.JsonProperty
import io.swcode.urbo.common.shared.GeoCoordinates

typealias LinearRing = List<GeoCoordinates>
typealias PolygonCoordinates = List<LinearRing>

data class GeoJsonGeometry @JsonCreator(mode = JsonCreator.Mode.PROPERTIES) constructor(
    @param:JsonProperty("type")
    val type: GeometryType = GeometryType.Polygon,

    @param:JsonProperty(value = "coordinates", required = true)
    val coordinates: PolygonCoordinates
)

enum class GeometryType {
    LineString,
    Polygon,
    MultiLineString,
    MultiPolygon,
}
