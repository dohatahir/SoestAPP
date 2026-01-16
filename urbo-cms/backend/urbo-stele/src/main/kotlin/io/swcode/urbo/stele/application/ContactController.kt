package io.swcode.urbo.stele.application

import io.swcode.urbo.stele.application.dto.ContactRequestDto
import io.swcode.urbo.stele.application.dto.ContactResponseDto
import io.swcode.urbo.stele.domain.contact.ContactService
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.util.UUID
import org.springframework.security.access.prepost.PreAuthorize

@RestController
@RequestMapping("/v1/contacts")
open class ContactController {
    @Autowired
    private var _contactService: ContactService? = null

    protected open fun getContactService(): ContactService = _contactService ?: throw IllegalStateException("contactService not initialized")

    @GetMapping
    open fun getAll(@RequestParam(required = false) ids: List<UUID>?): ResponseEntity<List<ContactResponseDto>> {
        val contacts = if (ids.isNullOrEmpty()) getContactService().getAll() else getContactService().getByIds(ids)
        return ResponseEntity.ok(contacts.map(ContactResponseDto::fromDomain))
    }

    @GetMapping("/{id}")
    open fun getById(@PathVariable id: UUID): ResponseEntity<ContactResponseDto> =
        ResponseEntity.ok(ContactResponseDto.fromDomain(getContactService().getById(id)))

    @PostMapping
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).CONTACT_WRITE)")
    open fun create(@RequestBody @Valid dto: ContactRequestDto): ResponseEntity<ContactResponseDto> =
        ResponseEntity.ok(ContactResponseDto.fromDomain(getContactService().create(dto.toDomain())))

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).CONTACT_WRITE)")
    open fun update(@PathVariable id: UUID, @RequestBody dto: ContactRequestDto): ResponseEntity<ContactResponseDto> =
        ResponseEntity.ok(ContactResponseDto.fromDomain(getContactService().update(id, dto.toDomain(id = id))))

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).CONTACT_WRITE)")
    open fun delete(@PathVariable id: UUID): ResponseEntity<Unit> =
        getContactService().delete(id).let { ResponseEntity.noContent().build() }
}
