package io.swcode.urbo.stele.domain.contact

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import java.util.UUID

@Entity
class Contact(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false, length = 120)
    var name: String,

    var number: String? = null,

    var mobileNumber: String? = null,

    var email: String? = null,

    var office: String? = null,

    var officeTimes: String? = null,

    var description: String? = null,

    var shortDescription: String,
) {
    fun updateFrom(other: Contact) {
        name = other.name
        number = other.number
        mobileNumber = other.mobileNumber
        email = other.email
        office = other.office
        officeTimes = other.officeTimes
        description = other.description
        shortDescription = other.shortDescription
    }

    override fun equals(other: Any?) = this === other || (other is Contact && id == other.id)
    override fun hashCode(): Int = id.hashCode()
}
