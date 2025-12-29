package com.techelevator.controller;

import com.techelevator.dao.ShoppingListDao;
import com.techelevator.dao.UserDao;
import com.techelevator.model.Item;
import com.techelevator.model.NewShoppingListDto;
import com.techelevator.model.ShoppingList;
import com.techelevator.model.User;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@CrossOrigin
@PreAuthorize("isAuthenticated()")
@RequestMapping("/api/list")
public class ShoppingListController {

    private ShoppingListDao shoppingListDao;
    private UserDao userDao;

    public ShoppingListController(ShoppingListDao shoppingListDao, UserDao userDao) {
        this.shoppingListDao = shoppingListDao;
        this.userDao = userDao;
    }

    @RequestMapping(path = "/{id}", method = RequestMethod.GET)
    public ShoppingList getList(@PathVariable int id) {
        return shoppingListDao.getShoppingListById(id);
    }

    @RequestMapping(method = RequestMethod.POST)
    public ShoppingList createList(@RequestBody NewShoppingListDto newShoppingList, Principal principal) {
        User currentUser = userDao.getUserByUsername(principal.getName());
        return shoppingListDao.createShoppingList(newShoppingList, currentUser.getId());
    }

    @RequestMapping(path = "/{listId}/claim", method = RequestMethod.PUT)
    public boolean claim(@PathVariable int listId, Principal principal) {
        String username;
        if(principal != null) {
            username = principal.getName();
        } else {
            username = "";
        }
        return shoppingListDao.claimList(listId, username);
    }

    @RequestMapping(path = "/{listId}/unclaim", method = RequestMethod.PUT)
    public void unclaim(@PathVariable int listId) {
        shoppingListDao.unclaimList(listId);
    }

    @PutMapping(path = "/{listId}/retailer/{retailer}")
    public void updateRetailer(@PathVariable int listId, @PathVariable String retailer) {
        shoppingListDao.updateRetailer(listId, retailer);
    }
}
