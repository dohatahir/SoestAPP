package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.stele.domain.contact.Contact
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.util.UUID

data class ContactRequestDto(

    @field:NotBlank(message = "Name must not be blank.")
    @field:Size(max = 120, message = "Name must be at most 120 characters.")
    val name: String,

    @field:Size(max = 50, message = "Number must be at most 50 characters.")
    val number: String? = null,

    @field:Size(max = 50, message = "Mobile number must be at most 50 characters.")
    val mobileNumber: String? = null,

    @field:Email(message = "Email must be a valid email address.")
    @field:Size(max = 255, message = "Email must be at most 255 characters.")
    val email: String? = null,

    @field:Size(max = 120, message = "Office must be at most 120 characters.")
    val office: String? = null,

    @field:Size(max = 500, message = "Office times must be at most 500 characters.")
    val officeTimes: String? = null,

    @field:Size(max = 200, message = "Description must be at most 200 characters.")
    val shortDescription: String,

    @field:Size(max = 1000, message = "Description must be at most 1000 characters.")
    val description: String? = null,
) {
    fun toDomain(id: UUID? = null): Contact =
        Contact(
            id = id ?: UUID.randomUUID(),
            name = name,
            number = number,
            mobileNumber = mobileNumber,
            email = email,
            office = office,
            officeTimes = officeTimes,
            description = description,
            shortDescription = shortDescription,
        )
}

data class ContactResponseDto(
    val id: UUID,
    val name: String,
    val number: String?,
    val mobileNumber: String?,
    val email: String?,
    val office: String?,
    val officeTimes: String?,
    val description: String?,
    val shortDescription: String,
) {
    companion object {
        fun fromDomain(entity: Contact) =
            ContactResponseDto(
                id = entity.id,
                name = entity.name,
                number = entity.number,
                mobileNumber = entity.mobileNumber,
                email = entity.email,
                office = entity.office,
                officeTimes = entity.officeTimes,
                description = entity.description,
                shortDescription = entity.shortDescription,
            )
    }
}
