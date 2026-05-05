package com.attijari.tijauth.dto;

public class LoginResponse {

    private String token;
    private long expiresIn;
    private UserDto user;

    public LoginResponse() {
    }

    public LoginResponse(String token, long expiresIn, UserDto user) {
        this.token = token;
        this.expiresIn = expiresIn;
        this.user = user;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public long getExpiresIn() {
        return expiresIn;
    }

    public void setExpiresIn(long expiresIn) {
        this.expiresIn = expiresIn;
    }

    public UserDto getUser() {
        return user;
    }

    public void setUser(UserDto user) {
        this.user = user;
    }

    public static class UserDto {
        private Long id;
        private String authenticator;
        private String role;
        private String firstName;
        private String lastName;
        private String email;
        private String phone;
        private String address;
        private String profilePicture;
        private String masterAgencyName;

        public UserDto() {
        }

        public UserDto(Long id, String authenticator, String role, String firstName,
                       String lastName, String email, String phone, String address, String profilePicture, String masterAgencyName) {
            this.id = id;
            this.authenticator = authenticator;
            this.role = role;
            this.firstName = firstName;
            this.lastName = lastName;
            this.email = email;
            this.phone = phone;
            this.address = address;
            this.profilePicture = profilePicture;
            this.masterAgencyName = masterAgencyName;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getAuthenticator() {
            return authenticator;
        }

        public void setAuthenticator(String authenticator) {
            this.authenticator = authenticator;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getFirstName() {
            return firstName;
        }

        public void setFirstName(String firstName) {
            this.firstName = firstName;
        }

        public String getLastName() {
            return lastName;
        }

        public void setLastName(String lastName) {
            this.lastName = lastName;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getAddress() {
            return address;
        }

        public void setAddress(String address) {
            this.address = address;
        }

        public String getProfilePicture() {
            return profilePicture;
        }

        public void setProfilePicture(String profilePicture) {
            this.profilePicture = profilePicture;
        }

        public String getMasterAgencyName() {
            return masterAgencyName;
        }

        public void setMasterAgencyName(String masterAgencyName) {
            this.masterAgencyName = masterAgencyName;
        }
    }
}
