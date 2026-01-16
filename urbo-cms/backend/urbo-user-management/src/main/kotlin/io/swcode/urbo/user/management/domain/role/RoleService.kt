package io.swcode.urbo.user.management.domain.role

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.stereotype.Service
import java.util.*

@Service
open class RoleService {
    @Autowired
    private var _roleRepository: RoleRepository? = null

    protected open fun getRoleRepository(): RoleRepository = _roleRepository ?: throw IllegalStateException("roleRepository not initialized")

    fun createRole(role: Role): Role {
        return getRoleRepository().save(role)
    }

    fun updateRole(roleId: UUID, name: String, permissions: List<String>): Role {
        getRoleRepository().findById(roleId).orElseThrow { UrboException(ROLE_NOT_FOUND, ErrorType.RESOURCE_NOT_FOUND) }
            .let { role ->
                role.name = name
                role.permissions = permissions.map { RolePermission(it) }
                return getRoleRepository().save(role)
            }
    }

    fun deleteRole(roleId: UUID) {
        getRoleRepository().findById(roleId).orElseThrow { UrboException(ROLE_NOT_FOUND, ErrorType.RESOURCE_NOT_FOUND) }
            .let {
                getRoleRepository().delete(it)
            }
    }

    fun getRoleById(roleId: UUID): Role {
        return getRoleRepository().findById(roleId)
            .orElseThrow { UrboException(ROLE_NOT_FOUND, ErrorType.RESOURCE_NOT_FOUND) }
    }

    fun getAllRoles(): List<Role> {
        return getRoleRepository().findAll()
    }

    companion object {
        const val ROLE_NOT_FOUND = "Role not found"
    }
}