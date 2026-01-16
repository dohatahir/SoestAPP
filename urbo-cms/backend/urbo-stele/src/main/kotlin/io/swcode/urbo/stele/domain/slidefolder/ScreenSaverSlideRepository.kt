package io.swcode.urbo.stele.domain.slidefolder

import io.swcode.urbo.stele.domain.steleconfiguration.ScreenSaverSlide
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.UUID

@Repository
interface ScreenSaverSlideRepository : JpaRepository<ScreenSaverSlide, UUID> {
    fun findByFolderIdOrderBySortIndexAsc(folderId: UUID): List<ScreenSaverSlide>
    fun countByFolderId(folderId: UUID): Long
    fun findAllByFolderIdOrderBySortIndexAsc(folderId: UUID): List<ScreenSaverSlide>
    fun findAllByFolderIdOrderBySortIndexAsc(folderId: UUID, pageable: Pageable): Page<ScreenSaverSlide>
}