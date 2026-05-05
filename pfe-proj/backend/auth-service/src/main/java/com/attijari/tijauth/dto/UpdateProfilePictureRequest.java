package com.attijari.tijauth.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class UpdateProfilePictureRequest {

    // Maximum size: ~5MB base64 string
    @NotNull(message = "Image data is required")
    @Size(max = 5000000, message = "Image is too large")
    private String base64Image;

    public UpdateProfilePictureRequest() {
    }

    public String getBase64Image() {
        return base64Image;
    }

    public void setBase64Image(String base64Image) {
        this.base64Image = base64Image;
    }
}
