package com.example.lifesense.services.account;

import com.example.lifesense.models.form.AccountUpdateFormModel;
import com.example.lifesense.models.form.PasswordChangeFormModel;
import com.example.lifesense.models.view.AccountViewModel;

public interface AccountService {

    /*
     * Gets account of the logged in user with api key and counts
     */
    AccountViewModel getAccount(String userEmail);

    /*
     * Updates username of the logged in user
     */
    AccountViewModel updateAccount(String userEmail, AccountUpdateFormModel account);

    /*
     * Changes password, current password has to match
     */
    void changePassword(String userEmail, PasswordChangeFormModel passwords);

    /*
     * Generates new api key, old key stops working
     */
    AccountViewModel regenerateApiKey(String userEmail);

    /*
     * Deletes user with all sensors and measurements
     */
    void deleteAccount(String userEmail);
}
