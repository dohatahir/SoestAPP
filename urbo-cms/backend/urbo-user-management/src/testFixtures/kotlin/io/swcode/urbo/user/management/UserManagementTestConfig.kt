package io.swcode.urbo.user.management

import io.mockk.mockk
import io.swcode.urbo.core.api.auth.AuthUserAdapter
import io.swcode.urbo.user.management.domain.user.userContext.UserContextService
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import org.springframework.context.annotation.Primary

@TestConfiguration
@Import(value = [UserManagementConfig::class])
class UserManagementTestConfig {

    @Bean
    fun authUserAdapterMock(): AuthUserAdapter {
        return mockk<AuthUserAdapter>()
    }

    @Bean
    @Primary
    fun testUserContextService(): UserContextService {
        return TestUserContextService()
    }
}