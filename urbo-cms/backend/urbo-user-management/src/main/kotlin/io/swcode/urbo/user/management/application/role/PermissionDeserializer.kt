package io.swcode.urbo.user.management.application.role


import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.user.management.domain.PermissionService
import org.springframework.stereotype.Component
import tools.jackson.core.JsonParser
import tools.jackson.core.type.TypeReference
import tools.jackson.databind.DeserializationContext
import tools.jackson.databind.ValueDeserializer

@Component
open class PermissionDeserializer(private val permissionService: PermissionService) :
    ValueDeserializer<List<String>>() {

    override fun deserialize(parser: JsonParser, ctxt: DeserializationContext): List<String> {
        val permissions: List<String> = parser.readValueAs(object : TypeReference<List<String>>() {})

        val availablePermissions = permissionService.getAllPermissions().map { it.value }
        val invalidPermissions = permissions.filterNot { availablePermissions.contains(it) }

        if (invalidPermissions.isNotEmpty()) {
            throw UrboException("Invalid permissions: $invalidPermissions")
        }

        return permissions
    }
}