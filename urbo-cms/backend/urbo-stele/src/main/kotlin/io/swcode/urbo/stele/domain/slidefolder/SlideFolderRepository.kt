package io.swcode.urbo.stele.domain.slidefolder

import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface SlideFolderRepository : JpaRepository<SlideFolder, UUID> {
    fun findByNameContainingIgnoreCase(name: String, pageable: Pageable): Page<SlideFolder>
}