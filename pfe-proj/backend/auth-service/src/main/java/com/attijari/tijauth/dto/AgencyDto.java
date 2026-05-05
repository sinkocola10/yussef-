package com.attijari.tijauth.dto;

public class AgencyDto {

    private Long id;
    private String code;
    private String name;
    private String governorateCode;
    private String address;

    public AgencyDto() {
    }

    public AgencyDto(Long id, String code, String name, String governorateCode, String address) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.governorateCode = governorateCode;
        this.address = address;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getGovernorateCode() {
        return governorateCode;
    }

    public void setGovernorateCode(String governorateCode) {
        this.governorateCode = governorateCode;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }
}
