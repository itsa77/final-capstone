package com.techelevator.dao;

import com.techelevator.dao.ItemDao;
import com.techelevator.exception.DaoException;
import com.techelevator.model.NewShoppingListDto;
import com.techelevator.model.ShoppingList;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.rowset.SqlRowSet;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
public class JdbcShoppingListDao implements ShoppingListDao{

    private final JdbcTemplate jdbcTemplate;
    private final ItemDao itemDao;

    public JdbcShoppingListDao(JdbcTemplate jdbcTemplate, ItemDao itemDao) {
        this.jdbcTemplate = jdbcTemplate;
        this.itemDao = itemDao;
    }

    @Override
    public ShoppingList getShoppingListById(int id) {
        ShoppingList shoppingList = null;
        String sql = "select * from shopping_list where list_id = ?;";
        try {
            SqlRowSet results = jdbcTemplate.queryForRowSet(sql, id);
            if (results.next()) {
                shoppingList = mapRowToShoppingList(results);
                shoppingList.setItems(itemDao.getItemsByListId(id));
            }
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        }
        return shoppingList;
    }

    @Override
    public List<ShoppingList> getLists(int groupId) {
        List<ShoppingList> output = new ArrayList<>();
        String sql = "select * from shopping_list where group_id = ?;";
        try {

            SqlRowSet results = jdbcTemplate.queryForRowSet(sql, groupId);
            while (results.next()) {
                output.add(mapRowToShoppingList(results));
            }
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        }
        return output;
    }

    @Override
    public ShoppingList createShoppingList(NewShoppingListDto newShoppingList, int userId) {
        ShoppingList shoppingList = null;
        String sql = "insert into shopping_list (group_id, list_name, created_by) " +
                "values (?, ?, ?) returning list_id;";
        int newListId = jdbcTemplate.queryForObject(sql, int.class, newShoppingList.getGroupId(),
                newShoppingList.getListName(), userId);

        shoppingList = getShoppingListById(newListId);
        return shoppingList;
    }

    @Override
    public boolean claimList(int listId, String username) {
        //function is a boolean to check whether list in already claimed, not yet implemented
        try {
            String sqlUpdate = "update shopping_list set claimed_by = ?, claimed_at = ? " +
                    "where list_id = ?;";
            jdbcTemplate.update(sqlUpdate, username, LocalDate.now(), listId);
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        } catch (DataIntegrityViolationException e) {
            throw new DaoException("Data integrity violation", e);
        }

        return true;
    }

    @Override
    public void unclaimList(int listId) {
        try {
            String sqlUpdate = "update shopping_list set claimed_by = null, claimed_at = null " +
                    "where list_id = ?;";
            jdbcTemplate.update(sqlUpdate, listId);
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        } catch (DataIntegrityViolationException e) {
            throw new DaoException("Data integrity violation", e);
        }
    }

    @Override
    public void updateRetailer(int listId, String retailer) {
        try {
            String sqlUpdate = "update shopping_list set retailer = ? " +
                    "where list_id = ?;";
            jdbcTemplate.update(sqlUpdate, retailer, listId);
        } catch (CannotGetJdbcConnectionException e) {
            throw new DaoException("Unable to connect to server or database", e);
        } catch (DataIntegrityViolationException e) {
            throw new DaoException("Data integrity violation", e);
        }
    }

    private ShoppingList mapRowToShoppingList(SqlRowSet rs) {
        ShoppingList shoppingList = new ShoppingList();
        shoppingList.setListId(rs.getInt("list_id"));
        shoppingList.setGroupId(rs.getInt("group_id"));
        shoppingList.setListName(rs.getString("list_name"));
        shoppingList.setRetailer(rs.getString("retailer"));
        shoppingList.setUniqueItems(rs.getInt("unique_items"));
        shoppingList.setCreatedBy(rs.getInt("created_by"));
        shoppingList.setCreatedAt(rs.getString("created_at"));
        shoppingList.setClaimedBy(rs.getString("claimed_by"));
        shoppingList.setCreatedAt(rs.getString("claimed_at"));

        return shoppingList;
    }
}
