# MY ACCOUNTS – Mobile Phase 1 Prototype

This is a free, offline-capable single-iPhone prototype.

## What works
- Multiple business profiles on one device
- Basic sales, purchase, receipt and payment entries
- Basic customer/supplier list
- Simple sales/purchase totals
- JSON export and restore
- PWA service worker cache

## Important limitations
- This is NOT production-ready accounting software.
- It does not implement double-entry bookkeeping, trial balance, audited P&L, balance sheet, GST return validation, e-invoice IRN generation, QR validation, multi-user access, peer-to-peer sync, or encryption.
- Data is stored in browser localStorage on this device. Clearing Safari website data can erase it. Export backups regularly.
- Do not use it as the sole statutory accounting or GST record.

## Run
Serve these files from a local HTTPS-capable or localhost development server for service worker support. To install on iPhone, host it from a secure HTTPS origin, open in Safari, use Share > Add to Home Screen. A static file opened directly may not enable offline PWA installation.
