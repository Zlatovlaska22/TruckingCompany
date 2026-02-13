package org.example.truckingcompany.repository;


import org.example.truckingcompany.model.Transport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransportRepository extends JpaRepository<Transport, Long> {

    List<Transport> findByStatus(String status);

    List<Transport> findByType(String type);

    List<Transport> findByDriverId(Integer driverId);

    // Найти конкретный транспорт водителя
    Optional<Transport> findByDriverIdAndId(Integer driverId, Long id);

    // Проверить, есть ли у водителя транспорт
    Boolean existsByDriverId(Integer driverId);

}
