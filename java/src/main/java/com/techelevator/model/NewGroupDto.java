package com.techelevator.model;

public class NewGroupDto {
    private String groupName;
    private String inviteCode;

    public NewGroupDto(String groupName, String inviteCode) {
        this.groupName = groupName;
        this.inviteCode = inviteCode;
    }

    public String getGroupName() {
        return groupName;
    }

    public void setGroupName(String groupName) {
        this.groupName = groupName;
    }

    public String getInviteCode() {
        return inviteCode;
    }

    public void setInviteCode(String inviteCode) {
        this.inviteCode = inviteCode;
    }
}
