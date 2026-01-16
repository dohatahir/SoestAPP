package io.swcode.urbo.cms.domain.model.shared

import jakarta.persistence.Column
import jakarta.persistence.Embeddable
import java.time.Instant

@Embeddable
data class ValidityPeriod(
    @Column(name = "valid_from")
    val from: Instant,
    @Column(name = "valid_to")
    val to: Instant? = null,
)
