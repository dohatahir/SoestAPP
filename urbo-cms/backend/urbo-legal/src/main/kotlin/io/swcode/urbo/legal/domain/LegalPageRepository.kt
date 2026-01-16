package io.swcode.urbo.legal.domain

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.UUID

@Repository
interface LegalPageRepository : JpaRepository<LegalPage, UUID> {
    fun findByType(type: LegalPageType): LegalPage?
    fun existsByType(type: LegalPageType): Boolean
}