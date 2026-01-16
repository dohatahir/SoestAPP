package io.swcode.urbo.legal.application

import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.legal.application.dto.LegalPageRequestDto
import io.swcode.urbo.legal.application.dto.LegalPageResponseDto
import io.swcode.urbo.legal.application.dto.SingleLocalizedLegalContentResponseDto
import io.swcode.urbo.legal.domain.LegalPageService
import io.swcode.urbo.legal.domain.LegalPageType
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/v1/legal-pages")
open class LegalPageController {
    @Autowired
    private var _legalPageService: LegalPageService? = null

    protected open fun getLegalPageService(): LegalPageService = _legalPageService ?: throw IllegalStateException("legalPageService not initialized")

    @PostMapping
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.legal.application.LegalPermission).LEGAL_PAGE_WRITE)")
    open fun createLegalPage(@RequestBody @Valid requestDto: LegalPageRequestDto): ResponseEntity<LegalPageResponseDto> {
        val legalPage = getLegalPageService().createLegalPage(requestDto.toEntity())
        return ResponseEntity.ok(LegalPageResponseDto.fromEntity(legalPage))
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.legal.application.LegalPermission).LEGAL_PAGE_WRITE)")
    open fun updateLegalPage(
        @PathVariable id: UUID,
        @RequestBody @Valid requestDto: LegalPageRequestDto
    ): ResponseEntity<LegalPageResponseDto> {
        val legalPage = getLegalPageService().updateLegalPage(id, requestDto.toEntity())
        return ResponseEntity.ok(LegalPageResponseDto.fromEntity(legalPage))
    }

    @GetMapping("/{id}")
    open fun getLegalPage(@PathVariable id: UUID): ResponseEntity<LegalPageResponseDto> {
        val legalPage = getLegalPageService().getLegalPageById(id)
        return ResponseEntity.ok(LegalPageResponseDto.fromEntity(legalPage))
    }

    @GetMapping("/type/{type}")
    open fun getLegalPageByType(@PathVariable type: LegalPageType): ResponseEntity<LegalPageResponseDto> {
        val legalPage = getLegalPageService().getLegalPageByType(type)
        return ResponseEntity.ok(LegalPageResponseDto.fromEntity(legalPage))
    }

    @GetMapping
    open fun getAllLegalPages(): ResponseEntity<List<LegalPageResponseDto>> {
        val legalPages = getLegalPageService().getAllLegalPages()
        return ResponseEntity.ok(legalPages.map { LegalPageResponseDto.fromEntity(it) })
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.legal.application.LegalPermission).LEGAL_PAGE_WRITE)")
    open fun deleteLegalPage(@PathVariable id: UUID): ResponseEntity<Unit> {
        getLegalPageService().deleteLegalPage(id)
        return ResponseEntity.noContent().build()
    }

    @GetMapping("/content/{type}")
    open fun getLegalPageContent(
        @PathVariable type: LegalPageType,
        @RequestParam language: Language
    ): ResponseEntity<SingleLocalizedLegalContentResponseDto> {
        val legalPage = getLegalPageService().getLegalPageByType(type)
        return ResponseEntity.ok(SingleLocalizedLegalContentResponseDto.fromEntity(legalPage, language))
    }
}