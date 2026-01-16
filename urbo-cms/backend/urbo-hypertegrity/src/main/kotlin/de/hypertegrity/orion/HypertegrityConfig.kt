package de.hypertegrity.orion

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.cloud.openfeign.EnableFeignClients
import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Configuration

@SpringBootApplication
@Configuration
@ComponentScan(basePackages = ["de.hypertegrity.orion"])
@EnableFeignClients(basePackages = ["de.hypertegrity.orion.client"])
open class HypertegrityConfig