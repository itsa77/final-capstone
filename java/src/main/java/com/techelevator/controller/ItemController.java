package com.techelevator.controller;

import com.techelevator.dao.ItemDao;
import com.techelevator.dao.UserDao;
import com.techelevator.model.Item;
import com.techelevator.model.User;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;

@RestController
@CrossOrigin
@PreAuthorize("isAuthenticated()")
@RequestMapping("/api/list")
public class ItemController {

    private ItemDao itemDao;
    private UserDao userDao;

    public ItemController(ItemDao itemDao, UserDao userDao){
        this.itemDao = itemDao;
        this.userDao = userDao;
    }

    @PostMapping("/{listId}/items")
    public void addItemToList(@PathVariable int listId, @RequestBody Item item, Principal principal){
        String username = principal.getName();
        int userId = userDao.getUserByUsername(username).getId();
        item.setAddedBy(userId);
        itemDao.addItem(listId, item);
    }

    @PutMapping("/{listId}/items/{itemId}/toggle")
    public void toggleItemChecked(@PathVariable int listId, @PathVariable int itemId) {
        itemDao.toggleItemChecked(listId, itemId);
    }

    @PutMapping("/{listId}/items/{itemId}")
    public void updateItem(@PathVariable int listId, @PathVariable int itemId, @RequestBody Item updatedItem, Principal principal){

        String username = principal.getName();
        User currentUser = userDao.getUserByUsername(username);
        int currentUserId = currentUser.getId();

        updatedItem.setLastModifiedBy(currentUserId);
        updatedItem.setLastModifiedAt(LocalDateTime.now());

        itemDao.updateItem(listId, itemId, updatedItem);
    }


    @DeleteMapping("/{listId}/items/{itemId}")
    public void deleteItemFromList(@PathVariable int listId, @PathVariable int itemId){
        itemDao.deleteItem(listId, itemId);
    }

    @DeleteMapping("/{listId}/items")
    public void clearListAndRelease(@PathVariable int listId){
        itemDao.clearListAndRelease(listId);
    }
}
