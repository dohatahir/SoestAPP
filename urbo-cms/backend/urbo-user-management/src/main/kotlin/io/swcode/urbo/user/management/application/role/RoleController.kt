package io.swcode.urbo.user.management.application.role

import io.swcode.urbo.user.management.domain.PermissionService
import io.swcode.urbo.user.management.domain.role.RoleService
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1")
@PreAuthorize("hasAuthority(T(io.swcode.urbo.user.management.application.UserManagementPermission).ADMINISTRATION)")
open class RoleController {
    @Autowired
    private var _roleService: RoleService? = null

    @Autowired
    private var _permissionService: PermissionService? = null

    protected open fun getRoleService(): RoleService = _roleService ?: throw IllegalStateException("roleService not initialized")

    protected open fun getPermissionService(): PermissionService = _permissionService ?: throw IllegalStateException("permissionService not initialized")

    @PostMapping("/roles")
    open fun createRole(@RequestBody @Valid request: RoleCreateDto): ResponseEntity<RoleResponseDto> {
        getRoleService().createRole(RoleCreateDto.toEntity(request)).also {
            return ResponseEntity.ok(RoleResponseDto.fromDomain(it))
        }
    }

    @PutMapping("/roles/{id}")
    open fun updateRole(
        @PathVariable id: UUID,
        @RequestBody @Valid request: RoleUpdateDto
    ): ResponseEntity<RoleResponseDto> {
        getRoleService().updateRole(id, request.name, request.permissions).let {
            return ResponseEntity.ok(RoleResponseDto.fromDomain(it))
        }
    }

    @DeleteMapping("/roles/{id}")
    open fun deleteRole(@PathVariable id: UUID): ResponseEntity<Unit> {
        getRoleService().deleteRole(id).let {
            return ResponseEntity.noContent().build()
        }
    }

    @GetMapping("/roles/{id}")
    open fun getRole(@PathVariable id: UUID): ResponseEntity<RoleResponseDto> {
        getRoleService().getRoleById(id).let {
            return ResponseEntity.ok(RoleResponseDto.fromDomain(it))
        }
    }

    @GetMapping("/roles")
    open fun getAllRoles(): ResponseEntity<List<RoleResponseDto>> {
        getRoleService().getAllRoles().let { roles ->
            return ResponseEntity.ok(roles.map { RoleResponseDto.fromDomain(it) })
        }
    }

    @GetMapping("/permissions")
    open fun getPermissions(): ResponseEntity<List<String>> {
        return ResponseEntity.ok(getPermissionService().getAllPermissions().map { it.value })
    }
}