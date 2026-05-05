UPDATE account_transactions SET type = 'SAVING_DEPOSIT'
WHERE type = 'WITHDRAW'
AND id IN (
    SELECT tx.id
    FROM account_transactions tx
    INNER JOIN saving_contributions sc
        ON sc.user_id = tx.user_id
        AND sc.amount = tx.amount
        AND sc.type IN ('MANUAL_DEPOSIT', 'AUTO_DEBIT')
);

COMMIT;
EXIT;
