package io.swcode.urbo.stele.domain.slidefolder

import io.swcode.urbo.stele.domain.steleconfiguration.ScreenSaverSlide
import jakarta.persistence.CascadeType
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.OneToMany
import java.util.UUID

@Entity
class SlideFolder(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false, unique = true, length = 120)
    var name: String,

    @Column(length = 500)
    var description: String? = null,

    @OneToMany(
        mappedBy = "folder",
        cascade = [CascadeType.ALL],
        orphanRemoval = true
    )
    val slides: MutableList<ScreenSaverSlide> = mutableListOf()
) {
    fun addSlide(slide: ScreenSaverSlide) {
        slides.add(slide)
        slide.folder = this
    }

    override fun equals(other: Any?) = this === other || (other is SlideFolder && id == other.id)
    override fun hashCode(): Int = id.hashCode()
}