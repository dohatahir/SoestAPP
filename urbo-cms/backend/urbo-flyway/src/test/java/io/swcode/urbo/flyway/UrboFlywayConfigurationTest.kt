package io.swcode.urbo.flyway

import io.mockk.every
import io.mockk.mockk
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import javax.sql.DataSource

class UrboFlywayConfigurationTest {

    private val underTest = UrboFlywayConfiguration()
    private val dataSource = mockk<DataSource>()

    @Test
    fun `should throw exception when duplicate module names are found`() {
        // Given
        val migration1 = mockk<UrboFlywayModule>()
        val migration2 = mockk<UrboFlywayModule>()

        every { migration1.moduleName } returns "module1"
        every { migration1.migrationLocation } returns "location1"

        every { migration2.moduleName } returns "module1" // Duplicate module name
        every { migration2.migrationLocation } returns "location2"

        val migrations = listOf(migration1, migration2)

        // When/Then
        val exception = assertThrows<IllegalStateException> {
            underTest.flywayMigrationStrategy(migrations, dataSource)
        }

        assert(exception.message!!.contains("Duplicate flyway module names found: module1"))
    }

    @Test
    fun `should throw exception when duplicate migration locations are found`() {
        // Given
        val migration1 = mockk<UrboFlywayModule>()
        val migration2 = mockk<UrboFlywayModule>()

        every { migration1.moduleName } returns "module1"
        every { migration1.migrationLocation } returns "location1"

        every { migration2.moduleName } returns "module2"
        every { migration2.migrationLocation } returns "location1" // Duplicate location

        val migrations = listOf(migration1, migration2)

        // When/Then
        val exception = assertThrows<IllegalStateException> {
            underTest.flywayMigrationStrategy(migrations, dataSource)
        }

        assert(exception.message!!.contains("Duplicate flyway migration locations found: location1"))
    }

    @Test
    fun `should not throw exception when all module names and locations are unique`() {
        // Given
        val migration1 = mockk<UrboFlywayModule>()
        val migration2 = mockk<UrboFlywayModule>()

        every { migration1.moduleName } returns "module1"
        every { migration1.migrationLocation } returns "location1"

        every { migration2.moduleName } returns "module2"
        every { migration2.migrationLocation } returns "location2"

        val migrations = listOf(migration1, migration2)

        // When/Then - No exception should be thrown
        underTest.flywayMigrationStrategy(migrations, dataSource)
    }
}
