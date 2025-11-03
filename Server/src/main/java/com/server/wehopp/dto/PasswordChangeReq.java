package com.server.wehopp.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
@Getter
@Setter
public class PasswordChangeReq {
    private String currentPassword;
    private String newPassword;

}
