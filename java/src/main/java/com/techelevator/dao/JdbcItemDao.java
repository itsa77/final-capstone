package com.techelevator.dao;

import com.techelevator.model.Item;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.rowset.SqlRowSet;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class JdbcItemDao implements ItemDao {

    private final JdbcTemplate jdbcTemplate;

    public JdbcItemDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void addItem(int listId, Item item){
        String sql = "INSERT INTO list_item (list_id, item_name, quantity, added_by, added_at) VALUES (?, ?, ?, ?, NOW())";
        jdbcTemplate.update(sql, listId, item.getItemName(), item.getQuantity(), item.getAddedBy());

        String listSql = "update shopping_list set unique_items = unique_items + 1 where list_id = ?;";
        jdbcTemplate.update(listSql, listId);
    }

    @Override
    public void toggleItemChecked(int listId, int itemId) {
        String sql = "UPDATE list_item SET checked = NOT checked WHERE list_id = ? AND item_id = ?";
        jdbcTemplate.update(sql, listId, itemId);
    }

    @Override
    public List<Item> getItemsByListId(int id) {
        List<Item> items = new ArrayList<>();
        String sql = "SELECT item_id, item_name, quantity, checked, added_by, added_at FROM list_item WHERE list_id = ? ORDER BY item_id";
        SqlRowSet results = jdbcTemplate.queryForRowSet(sql, id);
        while(results.next()) {
            Item item = new Item();
            item.setItemId(results.getInt("item_id"));
            item.setItemName(results.getString("item_name"));
            item.setQuantity(results.getInt("quantity"));
            item.setChecked(results.getBoolean("checked"));
            item.setAddedBy(results.getInt("added_by"));
            item.setAddedAt(results.getTimestamp("added_at").toLocalDateTime());
            items.add(item);
        } return items;
    }

    @Override
    public void deleteItem(int listId, int itemId){
        String sql = "DELETE FROM list_item WHERE list_id = ? AND item_id = ?";
        jdbcTemplate.update(sql, listId, itemId);

        String listSql = "update shopping_list set unique_items = unique_items - 1 where list_id = ?;";
        jdbcTemplate.update(listSql, listId);
    }

    @Override
    public void updateItem(int listId, int itemId, Item updatedItem) {
        String sql = "UPDATE list_item SET item_name = ?, quantity = ?, last_modified_by = ?, last_modified_at = NOW() " +
                "WHERE list_id = ? AND item_id = ?";
        jdbcTemplate.update(sql, updatedItem.getItemName(), updatedItem.getQuantity(),
                updatedItem.getLastModifiedBy(), listId, itemId);
    }

    @Override
    public void clearListAndRelease(int listId){
        String sql = "DELETE FROM list_item WHERE list_id = ?";
        jdbcTemplate.update(sql,listId);

        String unclaimSql = "UPDATE shopping_list SET claimed_by = NULL, unique_items = 0 WHERE list_id = ?";
        jdbcTemplate.update(unclaimSql, listId);
    }


}
