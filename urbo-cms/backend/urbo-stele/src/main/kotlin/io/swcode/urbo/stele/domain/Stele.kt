package io.swcode.urbo.stele.domain

import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.cms.search.meili.api.SearchIndexedEntity
import io.swcode.urbo.cms.search.index.SearchIndexEntityListener
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfiguration
import jakarta.persistence.*
import java.util.*

@Entity
@Table(name = "stele")
@EntityListeners(SearchIndexEntityListener::class)
class Stele(
    @Id
    override val id: UUID,

    var name: String,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "latitude", column = Column(name = "geolocation_latitude")),
        AttributeOverride(name = "longitude", column = Column(name = "geolocation_longitude"))
    )
    var geolocation: GeoCoordinates,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stele_configuration_id")
    var steleConfiguration: SteleConfiguration
) : SearchIndexedEntity {
    override val visible: Boolean = true

    fun updateFrom(other: Stele): Stele {
        name = other.name
        geolocation = other.geolocation
        steleConfiguration = other.steleConfiguration

        return this
    }
}
