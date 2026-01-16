package io.swcode.urbo.cms

import io.swcode.urbo.flyway.UrboFlywayConfiguration
import io.swcode.urbo.user.management.UserManagementConfig
import net.javacrumbs.shedlock.spring.annotation.EnableSchedulerLock
import org.springframework.boot.persistence.autoconfigure.EntityScan
import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Configuration
import org.springframework.context.annotation.Import
import org.springframework.data.jpa.repository.config.EnableJpaAuditing
import org.springframework.data.jpa.repository.config.EnableJpaRepositories

@Configuration
@ComponentScan
@EntityScan
@EnableJpaAuditing
@EnableJpaRepositories(basePackages = ["io.swcode.urbo.cms"])
@Import(value = [UserManagementConfig::class, UrboFlywayConfiguration::class])
@EnableSchedulerLock(defaultLockAtMostFor = "\${urbo.scheduler.lock.default-locked-at-most-for}")
open class CoreConfiguration