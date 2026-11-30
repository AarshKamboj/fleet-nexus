package com.fleet.everpservice.controller;

import com.fleet.everpservice.dto.WorkOrderRequest;
import com.fleet.everpservice.model.WorkOrder;
import com.fleet.everpservice.repository.WorkOrderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/work-orders")
@CrossOrigin(origins = "*")
public class WorkOrderController {

    private final WorkOrderRepository workOrderRepository;

    @Value("${erp.shared-secret}")
    private String expectedSharedSecret;

    public WorkOrderController(WorkOrderRepository workOrderRepository) {
        this.workOrderRepository = workOrderRepository;
    }

    @PostMapping("/trigger")
    public ResponseEntity<?> triggerWorkOrder(
            @RequestHeader(value = "X-Internal-Secret", required = false) String internalSecret,
            @RequestHeader(value = "X-Shared-Secret", required = false) String sharedSecret,
            @RequestBody WorkOrderRequest request) {

        String incomingSecret = (internalSecret != null && !internalSecret.isBlank())
                ? internalSecret
                : sharedSecret;

        if (incomingSecret == null || !incomingSecret.equals(expectedSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "error", "Unauthorized",
                    "message", "Invalid or missing internal secret header."
            ));
        }

        if (request == null || request.getVehicleId() == null || request.getVehicleId().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "error", "Bad Request",
                    "message", "vehicleId is required."
            ));
        }

        WorkOrder workOrder = new WorkOrder();
        workOrder.setVehicleId(request.getVehicleId());
        workOrder.setIssueDescription(
                request.getIssueDescription() != null ? request.getIssueDescription() : "Automatic Telemetry Anomaly Alert"
        );
        workOrder.setPriority(
                request.getPriority() != null ? request.getPriority() : "CRITICAL"
        );
        workOrder.setStatus("OPEN");

        WorkOrder savedOrder = workOrderRepository.save(workOrder);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedOrder);
    }

    @GetMapping
    public ResponseEntity<List<WorkOrder>> getAllWorkOrders() {
        return ResponseEntity.ok(workOrderRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getWorkOrderById(@PathVariable Long id) {
        return workOrderRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/vehicle/{vehicleId}")
    public ResponseEntity<List<WorkOrder>> getWorkOrdersByVehicle(@PathVariable String vehicleId) {
        return ResponseEntity.ok(workOrderRepository.findByVehicleId(vehicleId));
    }
}