package io.swcode.urbo.user.management

import io.swcode.urbo.web.UrboWebConfig
import org.springframework.boot.SpringBootConfiguration
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.context.annotation.Import


@SpringBootConfiguration
@EnableAutoConfiguration
@Import(UserManagementTestConfig::class, UrboWebConfig::class)
class TestConfig