package com.fleet.everpservice.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

public class WorkOrderRequest {

    private String vehicleId;

    @JsonAlias({"details", "issueType"})
    private String issueDescription;

    @JsonAlias({"severity"})
    private String priority;

    public WorkOrderRequest() {
    }

    public WorkOrderRequest(String vehicleId, String issueDescription, String priority) {
        this.vehicleId = vehicleId;
        this.issueDescription = issueDescription;
        this.priority = priority;
    }

    public String getVehicleId() {
        return vehicleId;
    }

    public void setVehicleId(String vehicleId) {
        this.vehicleId = vehicleId;
    }

    public String getIssueDescription() {
        return issueDescription;
    }

    public void setIssueDescription(String issueDescription) {
        this.issueDescription = issueDescription;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }
}