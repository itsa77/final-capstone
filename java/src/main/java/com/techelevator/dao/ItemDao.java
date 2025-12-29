package com.techelevator.dao;

import com.techelevator.model.Item;

import java.util.List;

public interface ItemDao {

    void deleteItem(int listId, int itemId);

    void updateItem(int listId, int itemId, Item updatedItem);

    void clearListAndRelease(int listId);

    void addItem(int listId, Item item);

    List<Item> getItemsByListId(int id);

    void toggleItemChecked(int listId, int itemId);
}
