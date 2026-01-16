package io.swcode.urbo.stele.domain.steleconfiguration

import jakarta.persistence.*
import java.time.Duration
import java.util.*

@Entity
@Table(name = "stele_screensaver")
class Screensaver(
    @Id
    val id: UUID = UUID.randomUUID(),

    var slideDuration: Duration = Duration.ofSeconds(5),

    @ElementCollection
    @CollectionTable(
        name = "screensaver_folder_selections",
        joinColumns = [JoinColumn(name = "screensaver_id")]
    )
    @AttributeOverrides(
        AttributeOverride(name = "folderId",  column = Column(name = "folder_id")),
        AttributeOverride(name = "takeCount", column = Column(name = "take_count"))
    )
    @OrderColumn(name = "position")
    var folderSelections: MutableList<FolderSelection> = mutableListOf()

) {
    fun replaceFolderSelections(newSelections: List<FolderSelection>) {
        folderSelections.clear()
        folderSelections.addAll(newSelections)
    }

    override fun equals(other: Any?) = this === other || (other is Screensaver && id == other.id)
    override fun hashCode(): Int = id.hashCode()
}

@Embeddable
data class FolderSelection(
    val folderId: UUID,
    val takeCount: Int
)