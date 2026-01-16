package io.swcode.urbo.stele.domain.steleconfiguration

import jakarta.persistence.Embeddable

@Embeddable
class TickerConfiguration(
    val enabled: Boolean = true,
    val filter: String = ""
)