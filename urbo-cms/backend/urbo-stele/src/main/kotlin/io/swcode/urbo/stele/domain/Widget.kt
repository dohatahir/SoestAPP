package io.swcode.urbo.stele.domain

import jakarta.persistence.*
import java.util.*

@Entity
@Table(name = "stele_widget")
class Widget(
    @Id
    val id: UUID,

    @Enumerated(EnumType.STRING)
    val geometry: WidgetGeometry,

    val position: Int,

    val type: String,

    val filter: String
)

enum class WidgetGeometry {
    LANDSCAPE,
    PORTRAIT,
    SQUARE,
    LARGE_SQUARE
}
