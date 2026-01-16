package io.swcode.urbo.flyway

/**
 * Interface for defining module-specific Flyway database migrations in the Urbo Framework.
 * This interface provides a standardized way to implement database migrations for different modules.
 * Each implementation represents a specific module's migration configuration and is responsible for:
 * - Defining a unique module name that identifies the migration set
 * - Specifying the location where migration scripts for this module can be found
 *
 * Implementations of this interface must be provided as Spring Beans to be automatically
 * discovered and used by the UrboFlywayConfiguration.
 *
 * Example implementation:
 * ```
 * @Component
 * class UrboCoreFlywayMigration : UrboFlywayModule {
 *     override val moduleName = "urbo-core"
 *     override val migrationLocation = "classpath:db/migration/urbo-core"
 * }
 * ```
 *
 * @property moduleName A unique identifier for the module, used to create a dedicated Flyway history table
 * @property migrationLocation The classpath location where migration scripts are stored. Must be specified using the
 *                            "classpath:" prefix (e.g., "classpath:db/migration/module-name")
 * @see UrboFlywayConfiguration
 */
interface UrboFlywayModule {
    val moduleName: String
    val migrationLocation: String
}
