package io.swcode.urbo.user.management.application.user

import io.swcode.urbo.user.management.application.user.dto.UserCreateDto
import io.swcode.urbo.user.management.application.user.dto.UserResponseDto
import io.swcode.urbo.user.management.application.user.dto.UserUpdateDto
import io.swcode.urbo.user.management.domain.user.UserService
import io.swcode.urbo.user.management.domain.user.userContext.DefaultUserContextService
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1")
@PreAuthorize("hasAuthority(T(io.swcode.urbo.user.management.application.UserManagementPermission).ADMINISTRATION)")
open class UserController {
    @Autowired
    private var _userService: UserService? = null
    
    @Autowired
    private var _userContextService: DefaultUserContextService? = null
    
    protected open fun getUserService(): UserService = _userService ?: throw IllegalStateException("userService not initialized")
    
    protected open fun getUserContextService(): DefaultUserContextService = _userContextService ?: throw IllegalStateException("userContextService not initialized")

    @GetMapping("/users")
    open fun getUsers(): ResponseEntity<List<UserResponseDto>> {
        return ResponseEntity.ok(getUserService().getUsers().map { UserResponseDto.fromDomain(it) })
    }

    @GetMapping("/users/{id}")
    open fun getUser(@PathVariable id: UUID): ResponseEntity<UserResponseDto> {
        return ResponseEntity.ok(UserResponseDto.fromDomain(getUserService().getUser(id)))
    }

    @PostMapping("/users")
    open fun createUser(@RequestBody @Valid request: UserCreateDto): ResponseEntity<UserResponseDto> {
        getUserService().createUser(request).let {
            return ResponseEntity.ok(UserResponseDto.fromDomain(it))
        }
    }

    @PutMapping("/users/{id}")
    open fun updateUser(
        @PathVariable id: UUID,
        @RequestBody @Valid request: UserUpdateDto
    ): ResponseEntity<UserResponseDto> {
        getUserService().updateUser(id, request).let {
            return ResponseEntity.ok(UserResponseDto.fromDomain(it))
        }
    }

    @DeleteMapping("/users/{id}")
    open fun deleteUser(@PathVariable id: UUID): ResponseEntity<Unit> {
        getUserService().deleteUser(id).let {
            return ResponseEntity.noContent().build()
        }
    }

    @PostMapping("/users/{id}/reset-password")
    open fun sendPasswordResetEmail(@PathVariable id: UUID): ResponseEntity<Unit> {
        getUserService().resetPassword(id).let {
            return ResponseEntity.noContent().build()
        }
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    open fun getCurrentUser(): ResponseEntity<UserResponseDto> {
        val userContext = getUserContextService().getUserContext()
        return ResponseEntity.ok(UserResponseDto.fromDomain(userContext))
    }
}

