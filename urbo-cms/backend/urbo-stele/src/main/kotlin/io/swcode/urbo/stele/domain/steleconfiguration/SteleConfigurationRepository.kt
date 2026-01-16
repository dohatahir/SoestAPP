package io.swcode.urbo.stele.domain.steleconfiguration

import org.springframework.data.jpa.repository.JpaRepository
import java.util.*

interface SteleConfigurationRepository : JpaRepository<SteleConfiguration, UUID>