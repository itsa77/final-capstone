package com.techelevator.dao;

import com.techelevator.exception.DaoException;
import com.techelevator.model.Group;
import com.techelevator.model.GroupMemberDto;
import com.techelevator.model.NewGroupDto;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.rowset.SqlRowSet;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Component
public class JdbcGroupDao implements GroupDao{
    private final JdbcTemplate jdbcTemplate;

    public JdbcGroupDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Group getGroupById(int id) {
        //TODO: add functionality
        Group group = null;
        String sql = "select * from group_table where group_id = ?;";
        try {
            SqlRowSet results = jdbcTemplate.queryForRowSet(sql, id);
            if (results.next()) {
                group = mapRowToGroup(results);
            }
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        }
        return group;
    }

    public Group getGroupByInvitationCode(String inviteCode){
        Group group = null;
        String sql = "select * from group_table where invite_code = ?;";
        try{
            SqlRowSet results = jdbcTemplate.queryForRowSet(sql, inviteCode);
            if(results.next()){
                group = mapRowToGroup(results);
            }
        }
        catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        }
        return group;
    }

    @Override
    public List<Group> getGroupsByUserId(int userId) {
        List<Group> output = new ArrayList<>();
        String sql = "select * from group_table " +
                "join group_member on group_member.group_id = group_table.group_id " +
                "where user_id = ?;";
        try {
            SqlRowSet results = jdbcTemplate.queryForRowSet(sql, userId);
            while (results.next()) {
                output.add(mapRowToGroup(results));
            }
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        }
        return output;
    }

    @Override
    public Group createGroup(NewGroupDto newGroupDto, int userId) {
        //TODO: add functionality
        Group group = null;
        String sql = "insert into group_table (group_name, invite_code, created_by) values (?,?,?) returning group_id";
        try {
            int GroupId = jdbcTemplate.queryForObject(sql, int.class,
                    newGroupDto.getGroupName(),
                    newGroupDto.getInviteCode(),
                    userId);
            GroupMemberDto foundingMember = new GroupMemberDto(GroupId, userId, "admin");
            createGroupMember(foundingMember); //adds user as admin to group
            group = getGroupById(GroupId);
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        } catch (DataIntegrityViolationException e) {
            throw new DaoException("Data integrity violation", e);
        }
        return group;
    }

    @Override
    public void createGroupMember(GroupMemberDto member){
        String alreadyExistsSql = "select count(*) from group_member where group_id = ? and user_id = ?;";
        String sql = "insert into group_member (group_id, user_id, role, status, joined_at) values (?,?,?,?,?)";
        try {
            int count = jdbcTemplate.queryForObject(alreadyExistsSql, int.class, member.getGroupId(), member.getUserId());
            if(count > 0) {
                return;
            }
            jdbcTemplate.update(sql,
                    member.getGroupId(),
                    member.getUserId(),
                    member.getRole(),
                    "active",  //user is added as active
                    new Date()); //new date is "now"
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        } catch (DataIntegrityViolationException e) {
            throw new DaoException("Data integrity violation", e);
        }
    }

    @Override
    public int removeGroupById(int id) {
        int numberOfRows = 0;
        String sql = "delete from group_table where group_id = ?;";
        try {
            numberOfRows = jdbcTemplate.update(sql, id);
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        } catch (DataIntegrityViolationException e) {
            throw new DaoException("Data integrity violation", e);
        }
        return numberOfRows;
    }

    @Override
    public void removeGroupMember(int groupId, int userId) {
        String checkMemberSql = "select count(*) from group_member where group_id = ? and user_id = ?";
        int count = jdbcTemplate.queryForObject(checkMemberSql, Integer.class, groupId, userId);

        if (count == 0) {
            throw new DaoException("User is not a member of this group.");
        }
        String sql = "delete from group_member where group_id = ? and user_id = ?;";
        try {
            jdbcTemplate.update(sql, groupId, userId);
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        } catch (DataIntegrityViolationException e) {
            throw new DaoException("Data integrity violation", e);
        }

        //remove group if empty
        String checkGroupSql = "select count(*) from group_member where group_id = ?;";
        int members = jdbcTemplate.queryForObject(checkGroupSql, Integer.class, groupId);
        if (members == 0) {
            removeGroupById(groupId);
        }
    }

    private Group mapRowToGroup(SqlRowSet rs) {
        Group group = new Group();
        group.setGroupId(rs.getInt("group_id"));
        group.setGroupName(rs.getString("group_name"));
        group.setInviteCode(rs.getString("invite_code"));
        group.setCreatedBy(rs.getInt("created_by"));
        group.setCreatedAt(rs.getString("created_at"));
        return group;
    }
}