package io.swcode.urbo.stele.domain

import org.springframework.data.jpa.repository.JpaRepository
import java.util.*

interface SteleRepository : JpaRepository<Stele, UUID>