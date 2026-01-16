package io.swcode.urbo.cms.domain.model.waste.service

import io.swcode.urbo.cms.domain.model.waste.WasteCollectionLocation
import io.swcode.urbo.cms.domain.model.waste.repository.WasteCollectionLocationRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
open class WasteIntegrationService(
    private val wasteCollectionLocationRepository: WasteCollectionLocationRepository
) {

    @Transactional
    open fun save(wasteCollectionLocation: WasteCollectionLocation): WasteCollectionLocation {
        val existing = wasteCollectionLocation.wasteId.let { wasteCollectionLocationRepository.findByWasteId(it) }

        return if (existing != null) {
            wasteCollectionLocationRepository.save(existing.updateFrom(wasteCollectionLocation))
        } else {
            wasteCollectionLocationRepository.save(wasteCollectionLocation)
        }
    }
}