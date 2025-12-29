package com.techelevator.dao;

import com.techelevator.model.NewShoppingListDto;
import com.techelevator.model.ShoppingList;

import java.util.List;

public interface ShoppingListDao {
    ShoppingList getShoppingListById(int id);

    ShoppingList createShoppingList(NewShoppingListDto newShoppingList, int userId);

    boolean claimList(int listId, String username);

    void unclaimList(int listId);

    List<ShoppingList> getLists(int groupId);

    void updateRetailer(int listId, String retailer);
}
