package io.swcode.urbo.stele.domain.contact

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
open class ContactService(
    private val contactRepository: ContactRepository
) {

    @Transactional(readOnly = true)
    open fun getAll(): List<Contact> = contactRepository.findAll()

    @Transactional(readOnly = true)
    open fun getById(id: UUID): Contact =
        contactRepository.findById(id).orElseThrow { NoSuchElementException("Contact $id not found") }

    @Transactional(readOnly = true)
    open fun getByIds(ids: List<UUID>): List<Contact> {
        val found = contactRepository.findAllById(ids).associateBy { it.id }
        return ids.mapNotNull(found::get)
    }

    @Transactional
    open fun create(contact: Contact): Contact =
        contactRepository.save(contact)

    @Transactional
    open fun update(id: UUID, updated: Contact): Contact {
        val existing = getById(id)
        existing.updateFrom(updated)
        return contactRepository.save(existing)
    }

    @Transactional
    open fun delete(id: UUID) {
        if (!contactRepository.existsById(id)) {
            throw NoSuchElementException("Contact $id not found")
        }
        contactRepository.deleteById(id)
    }
}
