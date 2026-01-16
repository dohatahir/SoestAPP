package io.swcode.urbo.flyway

import io.swcode.urbo.common.logging.createLogger
import org.flywaydb.core.Flyway
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import javax.sql.DataSource
/**
 *  Configuration class for managing Flyway database migrations in the Urbo Framework.
 *  This class provides a custom Flyway migration strategy that handles multiple module-specific
 *  migrations. It ensures that each module's migrations are executed with proper isolation by:
 *   - Validating that all module names are unique to prevent conflicts
 *   - Creating separate Flyway history tables for each module
 *   - Executing migrations for each module in the provided order
 *   - The configuration works with implementations of [UrboFlywayModule] which define module-specific migration details such as the module name and migration location.
 *
 *   @see UrboFlywayModule
 *   @see FlywayMigrationStrategy
 */
@Configuration
open class UrboFlywayConfiguration {
    companion object {
        private val logger = createLogger()
    }

    @Bean
    open fun flywayMigrationStrategy(flywayModules: List<UrboFlywayModule>, dataSource: DataSource): FlywayMigrationStrategy {
        logger.info("Preparing urbo flyway migration")

        // Validate uniqueness of module properties
        validateUniqueness(flywayModules, UrboFlywayModule::moduleName, "flyway module names")
        validateUniqueness(flywayModules, UrboFlywayModule::migrationLocation, "flyway migration locations")

        return FlywayMigrationStrategy {
            flywayModules.forEach { migrate(it, dataSource) }
            logger.info("Finished urbo flyway migration")
        }
    }

    private fun migrate(flywayModule: UrboFlywayModule, dataSource: DataSource) {
        logger.info("Migrating module ${flywayModule.moduleName} from location ${flywayModule.migrationLocation}")
        val historyTableName = "flyway_schema_history_${flywayModule.moduleName.lowercase().replace("-", "_")}"
        val flyway = Flyway.configure()
            .dataSource(dataSource)
            .locations(flywayModule.migrationLocation)
            .table(historyTableName)
            .validateOnMigrate(true)
            .load()

        if (!historyTableExists(dataSource, historyTableName)) {
            logger.info("No schema history table found for ${flywayModule.moduleName}, creating baseline...")
            flyway.baseline()
        }

        flyway.migrate()
    }

    /**
     * Validates that a specific property is unique across all module instances.
     *
     * @param modules The list of modules to validate
     * @param propertySelector Function to extract the property to check for uniqueness
     * @param propertyDescription Human-readable description of the property for error messages
     * @throws IllegalStateException if duplicate values are found
     */
    private fun <T> validateUniqueness(
        modules: List<UrboFlywayModule>,
        propertySelector: (UrboFlywayModule) -> T,
        propertyDescription: String
    ) {
        val values = modules.map(propertySelector)
        val duplicates = values.groupBy { it }.filter { it.value.size > 1 }.keys


        check(duplicates.isEmpty()) { "Duplicate $propertyDescription found: ${duplicates.joinToString()}. $propertyDescription must be unique." }
    }

    private fun historyTableExists(dataSource: DataSource, historyTableName: String): Boolean {
        return dataSource.connection.use { connection ->
            val metaData = connection.metaData
            val tables = metaData.getTables(null, "public", historyTableName, null)
            tables.next()
        }
    }
}
