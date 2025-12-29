package com.techelevator.dao;

import com.techelevator.model.Group;
import com.techelevator.model.GroupMemberDto;
import com.techelevator.model.NewGroupDto;

import java.util.List;

public interface GroupDao {
    Group getGroupById(int id);

    Group getGroupByInvitationCode(String inviteCode);

    Group createGroup(NewGroupDto newGroupDto, int userId);

    int removeGroupById(int id);

    List<Group> getGroupsByUserId(int userId);

    void createGroupMember(GroupMemberDto member);

    void removeGroupMember(int groupId, int userId);
}