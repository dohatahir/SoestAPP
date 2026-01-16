package io.swcode.urbo.user.management.domain

import io.swcode.urbo.permission.adapter.UserManagementPermissionProvider
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.permission.adapter.Permission
import io.swcode.urbo.user.management.application.UserManagementPermission
import io.swcode.urbo.user.management.domain.role.RolePermission
import jakarta.annotation.PostConstruct
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.stereotype.Service

@Service
open class PermissionService {
    @Autowired
    private var _permissionProviders: List<UserManagementPermissionProvider>? = null

    protected open fun getPermissionProviders(): List<UserManagementPermissionProvider> = _permissionProviders ?: throw IllegalStateException("permissionProviders not initialized")

    private val permissions: List<Permission> by lazy {
        UserManagementPermission.getAll() + getPermissionProviders().flatMap { it.permissions }
    }

    @PostConstruct
    fun initialize() {
        validatePermissions(permissions)
    }

    fun getAllPermissions(): List<RolePermission> = permissions.map(RolePermission::fromPermission)

    private fun validatePermissions(permissions: List<Permission>) {
        val duplicateValues = permissions.groupingBy { it.value }
            .eachCount()
            .filterValues { it > 1 }
            .keys

        if (duplicateValues.isNotEmpty()) {
            throw UrboException("Duplicate permission values detected: ${duplicateValues.joinToString()}")
        }
    }
}

