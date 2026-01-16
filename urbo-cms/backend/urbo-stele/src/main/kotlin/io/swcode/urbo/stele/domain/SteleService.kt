package io.swcode.urbo.stele.domain

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfigurationRepository
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
@Transactional
open class SteleService {
    @Autowired
    private var _steleRepository: SteleRepository? = null

    @Autowired
    private var _steleConfigurationRepository: SteleConfigurationRepository? = null

    protected open fun getSteleRepository(): SteleRepository =
        _steleRepository ?: throw IllegalStateException("steleRepository not initialized")

    protected open fun getSteleConfigurationRepository(): SteleConfigurationRepository =
        _steleConfigurationRepository ?: throw IllegalStateException("steleConfigurationRepository not initialized")

    open fun createStele(stele: Stele, configurationId: UUID): Stele {
        getSteleConfigurationById(configurationId).let {
            stele.steleConfiguration = it
            return getSteleRepository().save(stele)
        }
    }

    open fun updateStele(id: UUID, updatedStele: Stele, configurationId: UUID): Stele {
        val config = getSteleConfigurationById(configurationId)

        return getSteleById(id).let { existingStele ->
            existingStele.updateFrom(updatedStele)
            existingStele.steleConfiguration = config
            getSteleRepository().save(existingStele)
        }
    }

    open fun deleteStele(id: UUID) {
        getSteleById(id).let {
            getSteleRepository().delete(it)
        }
    }

    open fun getAllSteles(pageable: Pageable): Page<Stele> {
        return getSteleRepository().findAll(pageable)
    }

    open fun getSteleById(id: UUID): Stele {
        return getSteleRepository().findByIdOrNull(id)
            ?: throw UrboException("Stele not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
    }

    private fun getSteleConfigurationById(id: UUID) = getSteleConfigurationRepository().findByIdOrNull(id)
        ?: throw UrboException("Stele configuration not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
}