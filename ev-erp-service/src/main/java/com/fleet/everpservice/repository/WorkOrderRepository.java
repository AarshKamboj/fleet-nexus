package com.fleet.everpservice.repository;

import com.fleet.everpservice.model.WorkOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkOrderRepository extends JpaRepository<WorkOrder, Long> {

    List<WorkOrder> findByVehicleId(String vehicleId);

    List<WorkOrder> findByStatus(String status);
}