# MY ACCOUNTS Version 3.0

English-only interface. Includes party master, item master, item-wise Sales/Purchase invoices, and global search by party name/mobile, item name/SKU, and invoice number. Search results show invoice history and basic item movement/stock.

## Update safely
1. Export a backup from your existing app before replacing files.
2. Replace the website files in your GitHub Pages repository with all files in this ZIP.
3. Open the Pages URL in Safari and refresh. If an old version remains cached, close the tab and reopen it.
4. Immediately export a fresh backup after the first launch and verify the parties carried forward.

## Migration
The app reads the previous localStorage keys `my_accounts_phase2_v2` and `my_accounts_phase1_v1` once when no Version 3 data exists. Existing party records are carried forward. Old voucher/entry data is preserved in legacy fields but is not converted into invoices because item and party linkage may be unavailable. Keep the previous backup until you verify everything.

## Test workflow
- Add a Customer with a name and mobile number.
- Add an item with SKU and rates.
- Create a Sales invoice with one or more item lines.
- Search by the customer's name or mobile number; the invoice should appear.
- Search by item name or SKU; purchased/sold quantity and linked invoices should appear.
- Search by invoice number; the matching invoice should appear.

## Limitations
This is an early offline prototype, not production-ready statutory accounting. GST calculations/returns, IRN/e-Invoice registration, e-way bills, payment allocation/receipts, double-entry posting of item invoices, audit logs, encryption, access controls and multi-iPhone synchronization are not implemented. Data is stored locally in the browser on this iPhone. Export backups regularly. Official IRN generation requires internet access to an authorized IRP.


## Invoice party entry update
The invoice form now supports typing a party name/mobile and choosing an existing party from browser suggestions. A new party can be entered directly on the invoice form with a mobile number; it is saved automatically when the invoice is saved. Separate Party-page saving is not required for this invoice workflow.
