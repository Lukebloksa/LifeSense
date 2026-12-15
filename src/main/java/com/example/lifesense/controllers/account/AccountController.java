package com.example.lifesense.controllers.account;

import com.example.lifesense.models.form.AccountUpdateFormModel;
import com.example.lifesense.models.form.PasswordChangeFormModel;
import com.example.lifesense.models.view.AccountViewModel;
import com.example.lifesense.services.account.AccountService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping
    public AccountViewModel getAccount(Authentication authentication) {
        return accountService.getAccount(authentication.getName());
    }

    @PutMapping
    public AccountViewModel updateAccount(Authentication authentication, @RequestBody AccountUpdateFormModel account) {
        return accountService.updateAccount(authentication.getName(), account);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(Authentication authentication, @RequestBody PasswordChangeFormModel passwords) {
        accountService.changePassword(authentication.getName(), passwords);
    }

    @PostMapping("/api-key")
    public AccountViewModel regenerateApiKey(Authentication authentication) {
        return accountService.regenerateApiKey(authentication.getName());
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAccount(Authentication authentication) {
        accountService.deleteAccount(authentication.getName());
    }
}
