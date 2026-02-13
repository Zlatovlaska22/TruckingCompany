package org.example.truckingcompany.impl;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.VehicleInspectionInsurance;
import org.example.truckingcompany.repository.VehicleInspectionInsuranceRepository;
import org.example.truckingcompany.service.VehicleInspectionInsuranceService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleInspectionInsuranceServiceImpl
        implements VehicleInspectionInsuranceService {

    private final VehicleInspectionInsuranceRepository repository;

    @Override
    public List<VehicleInspectionInsurance> getAll() {
        return repository.findAll();
    }

    @Override
    public List<VehicleInspectionInsurance> getByTransportId(Long transportId) {
        return repository.findByTransportId(transportId);
    }

    @Override
    public VehicleInspectionInsurance getLatestByTransportId(Long transportId) {
        return repository.findFirstByTransportIdOrderByCreatedAtDesc(transportId)
                .orElse(null);
    }

    @Override
    public VehicleInspectionInsurance getOrCreateByTransportId(Long transportId) {
        VehicleInspectionInsurance existing = getLatestByTransportId(transportId);
        if (existing == null) {
            // Создаем новую запись с дефолтными значениями
            VehicleInspectionInsurance newRecord = new VehicleInspectionInsurance();
            newRecord.setTransportId(transportId);
            newRecord.setInspectionStartDate(LocalDate.now());
            newRecord.setInspectionEndDate(LocalDate.now().plusYears(1));
            newRecord.setInsuranceStartDate(LocalDate.now());
            newRecord.setInsuranceEndDate(LocalDate.now().plusYears(1));
            return repository.save(newRecord);
        }
        return existing;
    }

    @Override
    public VehicleInspectionInsurance getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("VehicleInspectionInsurance not found"));
    }

    @Override
    public VehicleInspectionInsurance save(VehicleInspectionInsurance entity) {
        return repository.save(entity);
    }

    @Override
    public VehicleInspectionInsurance update(Long id, VehicleInspectionInsurance entity) {
        VehicleInspectionInsurance existing = getById(id);

        existing.setTransportId(entity.getTransportId());
        existing.setInspectionStartDate(entity.getInspectionStartDate());
        existing.setInspectionEndDate(entity.getInspectionEndDate());
        existing.setInsuranceStartDate(entity.getInsuranceStartDate());
        existing.setInsuranceEndDate(entity.getInsuranceEndDate());

        return repository.save(existing);
    }

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }
}