package com.techelevator.controller;

import com.techelevator.dao.GroupDao;
import com.techelevator.dao.ShoppingListDao;
import com.techelevator.dao.UserDao;
import com.techelevator.model.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.List;

@RestController
@CrossOrigin
@PreAuthorize("isAuthenticated()")
@RequestMapping("/api/group")
public class GroupController {
    private GroupDao groupDao;
    private ShoppingListDao shoppingListDao;
    private UserDao userDao;

    public GroupController(GroupDao groupDao, ShoppingListDao shoppingListDao, UserDao userDao) {
        this.groupDao = groupDao;
        this.shoppingListDao = shoppingListDao;
        this.userDao = userDao;
    }

    @RequestMapping(path = "/{id}", method = RequestMethod.GET)
    public Group getGroup(@PathVariable int id) {
        return groupDao.getGroupById(id);
    }

    @RequestMapping(method = RequestMethod.POST)
    public Group createGroup(@RequestBody NewGroupDto newGroupDto, Principal principal) {
        User currentUser = userDao.getUserByUsername(principal.getName());
        return groupDao.createGroup(newGroupDto, currentUser.getId());
    }

    @RequestMapping(path = "/{id}/lists", method = RequestMethod.GET)
    public List<ShoppingList> getLists(@PathVariable int id) {
        return shoppingListDao.getLists(id);
    }

    @RequestMapping(path = "/join", method = RequestMethod.POST)
    public Group joinGroup(@RequestBody JoinRemoveGroupDto joinGroupDto, Principal principal) {
        User currentUser = userDao.getUserByUsername(principal.getName());
        Group group = groupDao.getGroupByInvitationCode(joinGroupDto.getInviteCode());
        if(group == null){
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Group not found");
        }
        GroupMemberDto newMember = new GroupMemberDto(group.getGroupId(), currentUser.getId(), "member");
        groupDao.createGroupMember(newMember);

        return group;

    }

    @RequestMapping(path = "/leave", method = RequestMethod.DELETE)
    public Group leaveGroup(@RequestBody LeaveGroupDto leaveGroupDto) {
        int groupId = leaveGroupDto.getGroupId();
        int userId = leaveGroupDto.getUserId();

        Group group = groupDao.getGroupById(groupId);

        if(group == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Group not found");
        }
        //Remove user from the group
        groupDao.removeGroupMember(groupId, userId);
        return group;
    }


}
