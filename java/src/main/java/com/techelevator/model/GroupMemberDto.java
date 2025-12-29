package com.techelevator.model;

import com.fasterxml.jackson.databind.util.ClassUtil;

public class GroupMemberDto {
    int groupId;
    int userId;
    String role;

    public GroupMemberDto(){

    }
    public GroupMemberDto(int groupId, int userId, String role){
        this.groupId = groupId;
        this.userId = userId;
        this.role = role;
    }

    public int getGroupId() {
        return groupId;
    }

    public void setGroupId(int groupId) {
        this.groupId = groupId;
    }

    public int getUserId() {
        return userId;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
