# Translation Review Packet — Gebya Notebook

**Scope:** every Amharic (Ge'ez) user-facing string in `artifacts/gebya/src`, with its English anchor and a `file:line` reference.

**What this is:** an audit sheet for owner + Merkato shopkeeper sign-off. It changes nothing.

- No source file was modified to produce this document.
- No Amharic was composed, machine-translated, or "improved" — strings are reproduced byte-exactly as they exist in the tree.
- Where a string is broken, the packet says so and stops. The reviewer re-derives it from the English anchor.

**How to regenerate:** `node scripts/audit/build.cjs`

## 1. Summary

Total catalogued entries: **2531**

| Review status | Entries | Meaning |
| --- | --- | --- |
| `[NEVER-REVIEWED]` | 1447 | Live in the UI with no dictionary backing and no documented review record. |
| `[VERIFIED]` | 859 | Amharic matches a reviewed context-dictionary value verbatim. |
| `[DRAFT-REVIEWED-PENDING]` | 184 | Composed during R1/R2 and already on a shortlist in `NEW_AMHARIC_STRINGS.md` / `R2-LABELS-DRAFT.md`. |
| `[ENGLISH-ONLY]` | 41 | English string with no Amharic sibling — the Amharic UI falls back to English. |

### By source shape

| Shape | Entries |
| --- | --- |
| `inline-ternary` | 775 |
| `amharic-only` | 608 |
| `dictionary-key` | 591 |
| `t-helper` | 311 |
| `locale-object` | 147 |
| `label-object` | 99 |

### By screen

| Screen | Entries |
| --- | --- |
| Context dictionaries (global) | 591 |
| Other | 391 |
| Settings | 251 |
| Staff | 241 |
| Admin | 149 |
| Customers | 139 |
| Auth & onboarding | 139 |
| Reports & story | 131 |
| Settlements | 89 |
| Settings — grouped draft | 66 |
| Utils & stores | 60 |
| Suppliers | 59 |
| Transactions — form | 57 |
| Settings — labels | 56 |
| Onboarding — labels | 46 |
| App shell | 31 |
| Transactions — labels | 31 |
| Shared labels | 4 |

## 2. Context dictionary (`src/context/dictionaries.js`)

| Map | Keys | Source lines |
| --- | --- | --- |
| `EN` | 418 | 1–431 |
| `AM` | 399 | 443–863 |
| `EN_OVERRIDES` | 178 | 865–1072 |
| `AM_OVERRIDES` | 527 | 1074–1674 |

- **151** keys exist only in `AM_OVERRIDES` (not in base `AM`) — these are the newest additions and have had the least review time.
- **135** keys exist only in `EN_OVERRIDES`.
- **9** keys have an `AM_OVERRIDES` value that *differs* from the base `AM` value. These are deliberate revisions; each one is a term decision someone already made.

### 2.1 Keys revised by `AM_OVERRIDES` (base value → override)

| Key | Base AM | Override AM | AM line |
| --- | --- | --- | --- |
| `about` | ስለ መተግበሪያው | ስለ ፕሮግራሙ | 1422 |
| `costPriceLabel` | የግዢ ዋጋ | የዋጋ | 1282 |
| `due` | የሚከፈልበት ቀን | መክፍያ | 1309 |
| `dueLabelShort` | የመክፈያ ቀን | መክፍያ | 1312 |
| `exportCSV` | CSV Export ያድርጉ | CSV ወደ ውጭ ላክ | 1417 |
| `iSoldLabel` | ሽያጭ ይመዝግቡ | ሸጥ | 1217 |
| `sessions` | የመተግበሪያ አጠቃቀም | ክፍለ ጊዜ | 1442 |
| `shareTitle` | ዕለታዊ ሪፖርት አጋራ | Gebya Sale | 1102 |
| `tue` | ማክሰኞ | ማክሰ | 1357 |

### 2.2 Keys added only by `AM_OVERRIDES`

| Key | EN | AM | AM line |
| --- | --- | --- | --- |
| `addDetailsLabel` | — | Add details (qty, price, more items) | 1090 |
| `addDiscountBtn` | — | + Add discount | 1112 |
| `addItem` | Add Item | አክል | 1633 |
| `addPhoto` | Add photo | ፎቶ ይጨምሩ | 1626 |
| `addRowsBtn` | — | Add 3 Rows | 1085 |
| `addShortBtn` | — | Add | 1086 |
| `addSupplier` | Add Supplier | አቅራቢ ለመመዝገብ | 1621 |
| `amountAria` | — | Amount | 1096 |
| `amountReceivedLabel` | Amount Received | የተቀበሉት መጠን | 1674 |
| `appearance` | Appearance | መልክ | 1119 |
| `appearanceHint` | Choose the look that feels easiest on your eyes. | ለዓይንዎ ቀላል የሚሆነውን መልክ ይምረጡ። | 1120 |
| `archiveBalanceWarning` | This customer has {balance} birr outstanding. Archived records are preserved for history. | ይህ ደንበኛ {balance} ብር ዕዳ አለበት። የአርክስ መዝገቦች ለታሪክ ይቀመጣሉ። | 1640 |
| `archiveConfirm` | Archive {name}? | {name} አርክስ? | 1639 |
| `archiveCustomer` | Archive Customer | ደንበኛን አርክስ | 1637 |
| `backAria` | Back | ተመለስ | 1660 |
| `chaseCount` | {count} need attention | {count} ትኩረት ይፈልጋሉ | 1653 |
| `clearFormBtn` | — | Clear form | 1108 |
| `clearFormConfirm` | — | Clear this sale? | 1109 |
| `clearFormDone` | — | Form cleared | 1110 |
| `clearFormHasRows` | — | Delete each row first (X button on the row) | 1111 |
| `clearPromise` | Clear promise | አስወግድ | 1649 |
| `colItem` | Item | ንጥል | 1666 |
| `colPrice` | Price | ዋጋ | 1668 |
| `colQty` | Qty | ብዛት | 1667 |
| `colTotal` | Total | ጠቅላላ | 1669 |
| `creditButton` | Credit | ዱቤ | 1618 |
| `creditGave` | YOU GAVE (Dubie) | እቃ በዱቤ ሰጠሁ (-) | 1622 |
| `creditGot` | YOU GOT (Paid) | ክፍያ ተቀበልኩ (+) | 1623 |
| `customerPhoneLabel` | — | Customer phone (optional) | 1094 |
| `customersLabel` | Customers | ደንበኞች | 1611 |
| `darkMode` | Dark | ጨለማ | 1122 |
| `daysOverdue` | {days} days overdue | {days} ቀን ያለፈው | 1651 |
| `deleteRowBtn` | — | Delete | 1075 |
| `discardDraft` | Discard | አስወግድ | 1665 |
| `discountLabel` | Discount | ቅናሽ | 1672 |
| `draftBannerTitle` | Unfinished sale | ያልተጠናቀቀ ሽያጭ ተገኝቷል | 1663 |
| `entriesEmpty` | No entries yet | ገና ምንም ምዝገባ የለም | 1607 |
| `entriesEmptyHint` | Tap above to start | ለመጀመር ከላይ ይጫኑ | 1608 |
| `entriesHeader` | ENTRIES | ምዝገባዎች | 1605 |
| `entriesShare` | Share | አጋራ | 1606 |
| `expenseButton` | Expense | ወጪ | 1617 |
| `exportFailed` | Export failed | ኤክስፖርት አልተሳካም | 1419 |
| `greetingAfternoon` | Keep going — record your sales as you sell | 📌 ቀጥል — ሽያጮን በሚሸጡበት ጊዜ ይመዝገቡ | 1599 |
| `greetingEvening` | Don't forget today's last sales | 🌙 የዛሬ የመጨረሻ ሽያጮን ያል⟿ | 1600 |
| `greetingMorning` | Good morning — start tracking today's sales | 👋 ዛሬ ዕለት — የዛሬ ሽያጮን ይመዝገቡ | 1598 |
| `invalidPhone` | — | Invalid phone number | 1095 |
| `itemPlaceholder` | — | Item... | 1074 |
| `itemsButton` | Simple | በቀላሉ | 1616 |
| `itemsCountLabel` | Items | እቃዎች | 1670 |
| `itemsSuffix` | — | items | 1081 |
| `lastSaleSection` | — | LAST SALE | 1076 |
| `lightMode` | Light | ብርሃን | 1121 |
| `liveSummaryItems` | — | Items | 1105 |
| `liveSummaryQty` | — | Qty | 1106 |
| `liveSummaryTotal` | — | Total | 1107 |
| `missedPromise` | Missed promise — was due {date} | የጠበቀው ቀን አልፏል — {date} ነበር | 1645 |
| `needAttention` | Need attention | ትኩረት የሚሹ | 1652 |
| `newSaleBtn` | — | New Sale | 1089 |
| `newSaleTitle` | New Sale | አዲስ ሽያጭ | 1659 |
| `noMatchingSales` | — | No matching sales | 1079 |
| `noSalesToday` | — | No sales today | 1080 |
| `offlineDetail` | saves on this phone | በዚህ ስልክ ይቀመጣል | 1543 |
| `offlineLabel` | Offline | ኔትወርክ የለም | 1542 |
| `offlineReadyDetail` | works without internet | ያለ ኢንተርኔት ይሰራል | 1550 |
| `offlineReadyStatus` | Offline ready | ከመስመር ውጭ ዝግጁ | 1549 |
| `paymentSaved` | Payment recorded | ክፍያ ተመዝግቧል | 1228 |
| `photoAddAria` | Take or choose photo | ፎቶ አክል | 1661 |
| `photoCaptureError` | — | Photo failed | 1099 |
| `photoMaxError` | — | You can attach up to 3 photos | 1098 |
| `promiseCleared` | Promise cleared | የተስፋፉበት ተወግዷል | 1648 |
| `promisedPayDate` | Promised to pay by {date} | እስከ {date} ይከፍላል ብሏል | 1644 |
| `promiseNote` | Note (optional) | ማስታወሻ (አማራጭ) | 1646 |
| `promisePayToday` | Promised to pay today | ዛሬ ይከፍላል ብሏል | 1650 |
| `promiseSaved` | Promise recorded | የተስፋፉበት ተመዝግቧል | 1647 |
| `proofHelper` | — | Proof of payment — bank transfer, telebirr, or other | 1093 |
| `recordPromise` | Record Promise | የተስፋፉበትን ቀን ይመዝግቡ | 1643 |
| `rememberPrefix` | — | Remember | 1077 |
| `reminders` | Reminders | ማስታወሻ | 1129 |
| `removeDiscountAria` | — | Remove discount | 1113 |
| `restoreCustomer` | Restore Customer | ደንበኛን መልስ | 1638 |
| `restoreDraft` | Restore | ወደነበረበት መልስ | 1664 |
| `saleButton` | Itemized | በእቃ ዝርዝር | 1615 |
| `saleFallback` | — | Sale | 1083 |
| `savedUndoLabel` | — | Saved ✓ | 1092 |
| `saveFailed` | Could not save. Please try again. | ማስቀመጥ አልተሳካም — እንደገና ይሞክሩ | 1631 |
| `saveNextBtn` | — | Save & Next | 1091 |
| `searchShortPlaceholder` | — | Search... | 1078 |
| `seeAllHistory` | — | See All History | 1082 |
| `shareFooter` | — | via Gebya | 1101 |
| `shopFallback` | — | Shop | 1100 |
| `subtotalLabel` | Subtotal | ድምር | 1671 |
| `suppliersLabel` | Suppliers | አቅራቢዎች | 1612 |
| `syncConflict` | Sync conflict | ሁከት ተፈጠረ | 1551 |
| `syncConflictLocalKept` | Your edits were kept and will be synced. | የእርስዎ ለውጦች ተጠብቀው ይመሳሰላሉ። | 1554 |
| `syncConflictRecordChanged` | Records changed on another device. Your version was kept and the other version was saved. | ሪከርዶች በሌላ መሣሪያ ተቀይረዋል። የእርስዎ ስሪት ተጠብቆ ሌላው ስሪት ተመዝግቧል። | 1553 |
| `syncConflictReviewNote` | Both versions are saved on this phone for review. | ሁለቱም ስሪቶች ለግምገማ በዚህ ስልክ ተቀምጠዋል። | 1577 |
| `syncConflictServerWon` | Updated from another device. The previous copy on this phone was saved. | በሌላ መሣሪያ ተዘምኗል። በዚህ ስልክ የነበረው ቅጂ ተመዝግቧል። | 1555 |
| `syncEntityCatalog` | Product | ዕቃ | 1571 |
| `syncEntityCustomer` | Customer | ደንበኛ | 1569 |
| `syncEntityCustomerEntry` | Customer account entry | የደንበኛ መዝገብ | 1570 |
| `syncEntityOther` | Record | ሪከርድ | 1576 |
| `syncEntitySettlement` | Settlement | ስምምነት | 1575 |
| `syncEntityStaff` | Staff member | የሠራተኛ አባል | 1574 |
| `syncEntitySupplier` | Supplier | አቅራቢ | 1572 |
| `syncEntitySupplierEntry` | Supplier entry | የአቅራቢ መዝገብ | 1573 |
| `syncEntityTransactions` | Sale or expense | ሽያጭ ወይም ወጪ | 1568 |
| `syncErrorAuth` | Your session expired. Sign in again to continue syncing. | የመግቢያ ክፍለ ጊዜ አልቋል። ማመሳሰልን ለመቀጠል እንደገና ይግቡ። | 1557 |
| `syncErrorGeneric` | Could not sync right now. Your changes are safe on this phone and will retry automatically. | አሁን ማመሳሰል አልተቻለም። ለውጦችዎ በዚህ ስልክ ደህና ናቸው፤ በራሱ ይከልሳል። | 1561 |
| `syncErrorOffline` | No internet connection. Your changes are saved on this phone and will sync when you are back online. | ኢንተርኔት የለም። ለውጦችዎ በዚህ ስልክ ተቀምጠዋል፤ ኢንተርኔት ሲመለስ ይመሳሰላሉ። | 1556 |
| `syncErrorParser` | The server reply was not understood. Your changes are safe and will retry. | የአገልጋዩ ምላሽ አልተረዳም። ለውጦችዎ ደህና ናቸው፤ በኋላ ይከልሳል። | 1560 |
| `syncErrorPermission` | You do not have permission to sync these changes. Ask the shop owner. | እነዚህን ለውጦች ለማመሳሰል ፈቃድ የለዎትም። የሱቁን ባለቤት ይጠይቁ። | 1558 |
| `syncErrorServer` | The server is busy right now. Your changes are safe on this phone and will retry automatically. | አገልጋዩ አሁን ተጨናንቋል። ለውጦችዎ በዚህ ስልክ ደህና ናቸው፤ በራሱ ይከልሳል። | 1559 |
| `syncPendingRetry` | Some records are waiting for the next sync. | አንዳንድ ሪከርዶች በሚቀጥለው ማመሳሰል ይጠበቃሉ። | 1552 |
| `syncStatusError` | Sync failed | ማመሳሰል አልተሳካም | 1565 |
| `syncStatusIdle` | Up to date | ተመሳስሏል | 1562 |
| `syncStatusOffline` | Offline | ኔትወርክ የለም | 1564 |
| `syncStatusPending` | Pending sync | ወደ ደመና እየጠበቀ | 1567 |
| `syncStatusSyncing` | Syncing | በማመሳሰል ላይ | 1563 |
| `syncStatusUnauthenticated` | Signed out | ወጥተዋል | 1566 |
| `tapAddItemToConfirm` | Tap Add Item to confirm | ለማስቀመጥ አክል ይጫኑ | 1634 |
| `telegramRetry` | Retry | እንደገና | 1545 |
| `telegramWaiting` | Telegram waiting | ቴሌግራም ይጠብቃል | 1544 |
| `toastCustomerUpdated` | Customer updated | ተስተካክሏል | 1591 |
| `toastEntryReversed` | Entry reversed | ተሰርዟል | 1595 |
| `toastEntryUpdated` | Entry updated | ተስተካክሏል | 1592 |
| `toastEntryUpdateFailed` | Could not update entry | ማስተካከል አልተሳካም | 1593 |
| `toastReverseFailed` | Could not reverse entry | ሰርዝ አልተሳካም | 1594 |
| `todaySalesTitle` | Today's Sales | የዛሬ ሽያጭ | 1662 |
| `totalLabel` | TOTAL | ጠቅላላ | 1673 |
| `trustCardAction` | Record your first sale | የመጀመሪያ ሽያጭዎን ይመዝግቡ | 1511 |
| `trustCardBody` | Save your sales, close the app, and open again later. Your records stay here on this phone. | ሽያጭዎን ይመዝግቡ፣ መተግበሪያውን ይዝጉ፣ በኋላ እንደገና ይክፈቱት። መዝገቦችዎ በዚህ ስልክ ላይ ይቆያሉ። | 1510 |
| `trustCardTitle` | Your notebook stays on this phone | የሱቅ ደብተርዎ በዚህ ስልክ ላይ ይቆያል | 1509 |
| `trustLastSaved` | Last saved | መጨረሻ የተመዘገበው | 1512 |
| `trustReopenHint` | Close and reopen anytime. Your records stay here. | በማንኛውም ጊዜ ይዝጉት እና ይክፈቱት - መዝገብዎ እዚሁ ይቆያል። | 1514 |
| `trustTodayCount` | saved today | ዛሬ የተመዘገቡ | 1513 |
| `txCredit` | credit | ዱቤ | 1580 |
| `txDelete` | Delete | ሰርዝ | 1582 |
| `txEdit` | Edit | አርትዕ | 1581 |
| `txExcess` | Excess | በላይ | 1587 |
| `txMore` | More | ተጨማሪ | 1585 |
| `txReversal` | Reversal | ሰርዝ | 1588 |
| `txShowItems` | Show items | እቃዎችን አሳይ | 1584 |
| `txUnaccounted` | Unaccounted | ቀሪ | 1586 |
| `txViewPhoto` | View transaction photo | የግብይት ፎቶ ይመልከቱ | 1583 |
| `updateButton` | Update | አድስ | 1548 |
| `updateFailed` | Could not update. Please try again. | ማስተካከል አልተሳካም — እንደገና ይሞክሩ | 1632 |
| `updateReady` | Update ready | አዲስ ስሪት ዝግጁ ነው | 1546 |
| `updateTapRefresh` | tap to refresh | ለማደስ ይጫኑ | 1547 |
| `yesterday` | — | Yesterday | 1084 |
| `youGave` | You gave | ለእኔ ሰጠ | 1627 |
| `youGot` | You got | ከእኔ ያገኘ | 1628 |

### 2.3 Dictionary entries with no Amharic value

| Key | EN | EN line |
| --- | --- | --- |
| `addAsNewCustomer` | Add as new customer | 1054 |
| `allFilter` | ሁሉም | 867 |
| `archivedFilter` | የተቀመጡ | 870 |
| `balanceShort` | BAL | 1055 |
| `canRemindFilter` | ማስታወሻ ይችላል | 869 |
| `closeReceiptBtn` | Close | 1067 |
| `completeSaleBtn` | Complete Sale | 1061 |
| `completeShareBtn` | Complete & Share | 1062 |
| `continueBtn` | Continue | 1065 |
| `creditOverview` | የዱቤ አጠቃላይ እይታ | 874 |
| `creditOwedLabel` | Credit owed | 1049 |
| `currencyShort` | birr | 1048 |
| `customerNamePlaceholder` | Customer name... | 1052 |
| `discardConfirmBtn` | Discard | 1066 |
| `discardSaleBody` | Unsaved data will be lost | 1064 |
| `discardSaleTitle` | Discard Sale? | 1063 |
| `doneBtn` | Done | 1059 |
| `download` | ያውርዱ | 871 |
| `exportCsv` | Export CSV | 872 |
| `exportPdf` | Export PDF | 873 |
| `filterLabel` | ማጣሪያ | 866 |
| `fullAmountUseCash` | Amount received is the full sale — use Cash instead. | 1050 |
| `grandTotalLabel` | Grand Total | 1069 |
| `noCustomerMatch` | No customer found | 1053 |
| `noOverdueTitle` | ምንም ያልተከፋለሉ ቀሪ ሂሳቦች የሉም | 876 |
| `overdueFilter` | ያልተከፋለሉ | 868 |
| `partialPayment` | Partial | 48 |
| `paymentLabel` | Payment | 1068 |
| `phoneShortLabel` | Phone: | 1058 |
| `pickShort` | Pick | 1056 |
| `previewBtn` | Preview | 1060 |
| `remindAll` | ማስታወሻ ({count}) | 875 |
| `shareToggle` | Share | 1057 |
| `sortNameAz` | ስም ኤ-ዝ | 865 |
| `sortRecentlyAdded` | Recently added | 218 |
| `statusActive` | ንቁ | 877 |
| `statusSettled` | ተጨርሷል | 878 |
| `toastCompleted` | Completed | 1070 |
| `toastCompletedShared` | Completed · Shared | 1071 |
| `toastDeletedUndo` | Deleted · UNDO | 1072 |
| `viaShort` | via | 1051 |

## 3. `[NEEDS-FIX]` — broken Amharic (highest priority)

These strings are live in the shipped UI and are **not valid Amharic**. Each row gives the English anchor so the reviewer can re-derive the whole sentence — patching the broken word in place will not produce correct copy.

> Owner instruction on record: *do NOT guess readings.* The intent is unrecoverable without a reviewer.

_No broken Amharic found._

## 4. Label modules (`src/labels/*`, `groupedLabels.js`)

These modules are the extraction programme's controlled surface. `src/labels/*` entries are **byte-locked** by unit tests against the inline strings they replaced, so their wording is frozen but unratified. `groupedLabels.js` is a draft holding composed strings that are explicitly **not** approved.

| Module | Entries | Status |
| --- | --- | --- |
| `src/components/settings/groupedLabels.js` | 33 | [DRAFT-REVIEWED-PENDING] |
| `src/labels/onboarding.js` | 22 | [DRAFT-REVIEWED-PENDING] |
| `src/labels/settings.js` | 28 | [DRAFT-REVIEWED-PENDING] |
| `src/labels/shared.js` | 1 | [DRAFT-REVIEWED-PENDING] |
| `src/labels/transactions.js` | 15 | [DRAFT-REVIEWED-PENDING] |

### 4.1 Every label entry

| Anchor | Status | English | Amharic | Raw source |
| --- | --- | --- | --- | --- |
| `src/components/settings/groupedLabels.js:17` | [DRAFT-REVIEWED-PENDING] | SHOP | ሱቅ | shop: { en: 'SHOP', am: 'ሱቅ' },                                   // ✅ dictionary shop |
| `src/components/settings/groupedLabels.js:18` | [DRAFT-REVIEWED-PENDING] | MONEY & CREDIT | ገንዘብ እና ዱቤ | money: { en: 'MONEY & CREDIT', am: 'ገንዘብ እና ዱቤ' },              // ⚠ composed |
| `src/components/settings/groupedLabels.js:19` | [DRAFT-REVIEWED-PENDING] | MY APP | የእርስዎ መተግበሪያ | myApp: { en: 'MY APP', am: 'የእርስዎ መተግበሪያ' },                    // ⚠ composed |
| `src/components/settings/groupedLabels.js:22` | [DRAFT-REVIEWED-PENDING] | MY ACCOUNT | የእርስዎ መለያ | myAccount: { en: 'MY ACCOUNT', am: 'የእርስዎ መለያ' },                // ⚠ composed |
| `src/components/settings/groupedLabels.js:26` | [DRAFT-REVIEWED-PENDING] | Shop Profile | የሱቅ መገለጫ | profile: { en: 'Shop Profile', am: 'የሱቅ መገለጫ' },                 // ✅ ShopTab |
| `src/components/settings/groupedLabels.js:27` | [DRAFT-REVIEWED-PENDING] | Items | እቃዎች | items: { en: 'Items', am: 'እቃዎች' },                              // ✅ ShopTab |
| `src/components/settings/groupedLabels.js:30` | [DRAFT-REVIEWED-PENDING] | Recurring Expenses | ወርሃዊ ወጪ | recurring: { en: 'Recurring Expenses', am: 'ወርሃዊ ወጪ' },          // ✅ ShopTab |
| `src/components/settings/groupedLabels.js:31` | [DRAFT-REVIEWED-PENDING] | Dubie (Credit) Rules | የዱቤ ህጎች | dubieRules: { en: 'Dubie (Credit) Rules', am: 'የዱቤ ህጎች' },      // ✅ MoneyTab |
| `src/components/settings/groupedLabels.js:32` | [DRAFT-REVIEWED-PENDING] | Payment Channels | የክፍያ መንገዶች | paymentChannels: { en: 'Payment Channels', am: 'የክፍያ መንገዶች' }, // ✅ MoneyTab |
| `src/components/settings/groupedLabels.js:33` | [DRAFT-REVIEWED-PENDING] | Plan | እቅድ | plan: { en: 'Plan', am: 'እቅድ' },                                 // ⚠ new |
| `src/components/settings/groupedLabels.js:34` | [DRAFT-REVIEWED-PENDING] | Alerts & reminders | ማስታወቂያዎች | alerts: { en: 'Alerts & reminders', am: 'ማስታወቂያዎች' },           // ⚠ EN new / AM existing token |
| `src/components/settings/groupedLabels.js:35` | [DRAFT-REVIEWED-PENDING] | Remind customers | ለደንበኞች ማስታወቂያ | remindCustomers: { en: 'Remind customers', am: 'ለደንበኞች ማስታወቂያ' }, // ⚠ composed |
| `src/components/settings/groupedLabels.js:36` | [DRAFT-REVIEWED-PENDING] | Backup & sync | መጠባበቂያ እና ማመሳሰል | backupSync: { en: 'Backup & sync', am: 'መጠባበቂያ እና ማመሳሰል' },     // ⚠ composed |
| `src/components/settings/groupedLabels.js:37` | [DRAFT-REVIEWED-PENDING] | Password & devices | የሚስጥር ቃል እና መሣሪያዎች | passwordDevices: { en: 'Password & devices', am: 'የሚስጥር ቃል እና መሣሪያዎች' }, // ⚠ MUST-FIX applied (የሚስጥር) |
| `src/components/settings/groupedLabels.js:38` | [DRAFT-REVIEWED-PENDING] | Appearance | መልክ | appearance: { en: 'Appearance', am: 'መልክ' },                     // ✅ dictionary appearance |
| `src/components/settings/groupedLabels.js:39` | [DRAFT-REVIEWED-PENDING] | Language | ቋንቋ | language: { en: 'Language', am: 'ቋንቋ' },                         // ✅ dictionary |
| `src/components/settings/groupedLabels.js:40` | [DRAFT-REVIEWED-PENDING] | Help & Support | እርዳታ እና ድጋፍ | help: { en: 'Help & Support', am: 'እርዳታ እና ድጋፍ' },              // ✅ DataTab |
| `src/components/settings/groupedLabels.js:41` | [DRAFT-REVIEWED-PENDING] | About Gebya | ስለ ገበያ | about: { en: 'About Gebya', am: 'ስለ ገበያ' },                      // ✅ DataTab (ገበያ spelling) |
| `src/components/settings/groupedLabels.js:42` | [DRAFT-REVIEWED-PENDING] | Sign out | ውጣ | signOut: { en: 'Sign out', am: 'ውጣ' },                            // ⚠ user-review shortlist |
| `src/components/settings/groupedLabels.js:44` | [DRAFT-REVIEWED-PENDING] | My alerts | የእኔ ማስታወቂያዎች | myAlerts: { en: 'My alerts', am: 'የእኔ ማስታወቂያዎች' },          // ⚠ composed |
| `src/components/settings/groupedLabels.js:45` | [DRAFT-REVIEWED-PENDING] | My phone | የእኔ ስልክ | myPhone: { en: 'My phone', am: 'የእኔ ስልክ' },                    // ⚠ composed (`ስልክ` ✅) |
| `src/components/settings/groupedLabels.js:46` | [DRAFT-REVIEWED-PENDING] | My password | የእኔ የሚስጥር ቃል | myPassword: { en: 'My password', am: 'የእኔ የሚስጥር ቃል' },          // ⚠ MUST-FIX applied (was `የይምት` = insult) |
| `src/components/settings/groupedLabels.js:51` | [DRAFT-REVIEWED-PENDING] | configured | ተዋቅሯል | configured: { en: 'configured', am: 'ተዋቅሯል' }, |
| `src/components/settings/groupedLabels.js:53` | [DRAFT-REVIEWED-PENDING] | more taps | ተጨማሪ መታ | moreTaps: { en: 'more taps', am: 'ተጨማሪ መታ' }, |
| `src/components/settings/groupedLabels.js:56` | [DRAFT-REVIEWED-PENDING] | Sign out? | መውጣት? | signOutTitle: { en: 'Sign out?', am: 'መውጣት?' }, |
| `src/components/settings/groupedLabels.js:58` | [DRAFT-REVIEWED-PENDING] | You will need your phone number to sign in again. | እንደገና ለመግባት የስልክ ቁጥርዎ ያስፈልጋል። | en: 'You will need your phone number to sign in again.', |
| `src/components/settings/groupedLabels.js:67` | [DRAFT-REVIEWED-PENDING] | Records not yet synced | ያልተመሳሰሉ መዝገቦች | unsyncedTitle: { en: 'Records not yet synced', am: 'ያልተመሳሰሉ መዝገቦች' }, |
| `src/components/settings/groupedLabels.js:69` | [DRAFT-REVIEWED-PENDING] | ‹fn› (n) | ‹fn› (n) | en: (n) => `${n} ${n === 1 ? 'record has' : 'records have'} not yet synced.`, |
| `src/components/settings/groupedLabels.js:73` | [DRAFT-REVIEWED-PENDING] | They stay on this phone and upload next time you are online. | በዚህ ስልክ ላይ ይቀራሉ፤ እርስ ጊዜ በመስመር ላይ ሲሆን ይላካሉ። | en: 'They stay on this phone and upload next time you are online.', |
| `src/components/settings/groupedLabels.js:76` | [DRAFT-REVIEWED-PENDING] | Sync now | አሁን አማሳይ። | syncNow: { en: 'Sync now', am: 'አሁን አማሳይ።' }, |
| `src/components/settings/groupedLabels.js:77` | [DRAFT-REVIEWED-PENDING] | Sign out anyway | ምንም አልተከለከለም ውጣ | signOutAnyway: { en: 'Sign out anyway', am: 'ምንም አልተከለከለም ውጣ' }, |
| `src/components/settings/groupedLabels.js:79` | [DRAFT-REVIEWED-PENDING] | Set | ተዋቅሯል | set: { en: 'Set', am: 'ተዋቅሯል' }, |
| `src/components/settings/groupedLabels.js:80` | [DRAFT-REVIEWED-PENDING] | Not set | አልተዋቀረም | notSet: { en: 'Not set', am: 'አልተዋቀረም' }, |
| `src/labels/onboarding.js:25` | [DRAFT-REVIEWED-PENDING] | Two ways to use Gebya | ገበያን ለመጠቀም ሁለት መንገዶች | kicker: { en: 'Two ways to use Gebya', am: 'ገበያን ለመጠቀም ሁለት መንገዶች' }, |
| `src/labels/onboarding.js:26` | [DRAFT-REVIEWED-PENDING] | Select Account Type | የአጠቃቀም አይነት ይምረጡ | chooseType: { en: 'Select Account Type', am: 'የአጠቃቀም አይነት ይምረጡ' }, |
| `src/labels/onboarding.js:27` | [DRAFT-REVIEWED-PENDING] | Shop Owner | የሱቅ ባለቤት | ownerTitle: { en: 'Shop Owner', am: 'የሱቅ ባለቤት' }, |
| `src/labels/onboarding.js:28` | [DRAFT-REVIEWED-PENDING] | Create your own notebook | የራስዎን ማስታወሻ ይፍጠሩ | ownerSub: { en: 'Create your own notebook', am: 'የራስዎን ማስታወሻ ይፍጠሩ' }, |
| `src/labels/onboarding.js:29` | [DRAFT-REVIEWED-PENDING] | Join a Shop | ሱቅ ይቀላቀሉ | joinTitle: { en: 'Join a Shop', am: 'ሱቅ ይቀላቀሉ' }, |
| `src/labels/onboarding.js:30` | [DRAFT-REVIEWED-PENDING] | Connect as a staff member | እንደ ሰራተኛ ይገናኙ | joinSub: { en: 'Connect as a staff member', am: 'እንደ ሰራተኛ ይገናኙ' }, |
| `src/labels/onboarding.js:31` | [DRAFT-REVIEWED-PENDING] | ወደ አማርኛ ቀይር | Switch to English | langToggleLabel: { en: 'ወደ አማርኛ ቀይር', am: 'Switch to English' }, |
| `src/labels/onboarding.js:32` | [DRAFT-REVIEWED-PENDING] | አማርኛ | English | langToggleText: { en: 'አማርኛ', am: 'English' }, |
| `src/labels/onboarding.js:33` | [DRAFT-REVIEWED-PENDING] | Back | ተመለስ | back: { en: 'Back', am: 'ተመለስ' }, |
| `src/labels/onboarding.js:34` | [DRAFT-REVIEWED-PENDING] | Set up your notebook | የሱቅዎን ማስታወሻ ደብተር ያዘጋጁ | formTitle: { en: 'Set up your notebook', am: 'የሱቅዎን ማስታወሻ ደብተር ያዘጋጁ' }, |
| `src/labels/onboarding.js:35` | [DRAFT-REVIEWED-PENDING] | Your Name | ስም | nameLabel: { en: 'Your Name', am: 'ስም' }, |
| `src/labels/onboarding.js:36` | [DRAFT-REVIEWED-PENDING] | Enter your name | ስምዎን ያስገቡ | namePlaceholder: { en: 'Enter your name', am: 'ስምዎን ያስገቡ' }, |
| `src/labels/onboarding.js:37` | [DRAFT-REVIEWED-PENDING] | Please enter your name | እባክዎ ስም ያስገቡ | nameError: { en: 'Please enter your name', am: 'እባክዎ ስም ያስገቡ' }, |
| `src/labels/onboarding.js:38` | [DRAFT-REVIEWED-PENDING] | Phone Number | ስልክ ቁጥር | phoneLabel: { en: 'Phone Number', am: 'ስልክ ቁጥር' }, |
| `src/labels/onboarding.js:39` | [DRAFT-REVIEWED-PENDING] | Enter a valid phone number | እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ | phoneError: { en: 'Enter a valid phone number', am: 'እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ' }, |
| `src/labels/onboarding.js:40` | [DRAFT-REVIEWED-PENDING] | Saving... | በማስቀመጥ ላይ... | saving: { en: 'Saving...', am: 'በማስቀመጥ ላይ...' }, |
| `src/labels/onboarding.js:41` | [DRAFT-REVIEWED-PENDING] | Start | ጀምር | startCta: { en: 'Start', am: 'ጀምር' }, |
| `src/labels/onboarding.js:43` | [DRAFT-REVIEWED-PENDING] | Saved on this phone — connect to internet to enable sync | በዚህ ስልክ ብቻ ተቀምጧል — ኢንተርኔት ሲገኝ ማገናኘት ይችላሉ | en: 'Saved on this phone — connect to internet to enable sync', |
| `src/labels/onboarding.js:56` | [DRAFT-REVIEWED-PENDING] | This phone number is already registered | ይህ ስልክ ቁጥር ቀድሞ ተመዝግቧል | en: 'This phone number is already registered', |
| `src/labels/onboarding.js:60` | [DRAFT-REVIEWED-PENDING] | Another Gebya notebook already uses this number, so this one was not created. Continue without the number, or enter a different one. | ይህ ቁጥር በሌላ ማስታወሻ ጥቅም ላይ ስለሚውል ይህ አልተፈጠረም። ያለ ቁጥር ይቀጥሉ፣ ወይም ሌላ ቁጥር ያስገቡ። | en: 'Another Gebya notebook already uses this number, so this one was not created. Continue without the number, or enter a different one.', |
| `src/labels/onboarding.js:63` | [DRAFT-REVIEWED-PENDING] | Continue without number | ያለ ቁጥር ቀጥሉ | phoneConflictContinue: { en: 'Continue without number', am: 'ያለ ቁጥር ቀጥሉ' }, |
| `src/labels/onboarding.js:64` | [DRAFT-REVIEWED-PENDING] | Change number | ቁጥር ይቀይሩ | phoneConflictChange: { en: 'Change number', am: 'ቁጥር ይቀይሩ' }, |
| `src/labels/settings.js:9` | [DRAFT-REVIEWED-PENDING] | Set shop name | የሱቅ ስም ያስገቡ | setName: { en: 'Set shop name', am: 'የሱቅ ስም ያስገቡ' }, |
| `src/labels/settings.js:10` | [DRAFT-REVIEWED-PENDING] | Add shop phone number | የስልክ ቁጥር ያስገቡ | setPhone: { en: 'Add shop phone number', am: 'የስልክ ቁጥር ያስገቡ' }, |
| `src/labels/settings.js:11` | [DRAFT-REVIEWED-PENDING] | Set up a payment channel | የክፍያ መንገድ ያዋቅሩ | setUpChannel: { en: 'Set up a payment channel', am: 'የክፍያ መንገድ ያዋቅሩ' }, |
| `src/labels/settings.js:12` | [DRAFT-REVIEWED-PENDING] | Add items to catalog | እቃዎች ያስገቡ | addItems: { en: 'Add items to catalog', am: 'እቃዎች ያስገቡ' }, |
| `src/labels/settings.js:13` | [DRAFT-REVIEWED-PENDING] | Add recurring expenses | ወርሃዊ ወጪ ይመዝግቡ | addRecurring: { en: 'Add recurring expenses', am: 'ወርሃዊ ወጪ ይመዝግቡ' }, |
| `src/labels/settings.js:14` | [DRAFT-REVIEWED-PENDING] | Add › | ያስገቡ › | ctaAdd: { en: 'Add ›', am: 'ያስገቡ ›' }, |
| `src/labels/settings.js:15` | [DRAFT-REVIEWED-PENDING] | Setup › | ያዋቅሩ › | ctaSetup: { en: 'Setup ›', am: 'ያዋቅሩ ›' }, |
| `src/labels/settings.js:18` | [DRAFT-REVIEWED-PENDING] | Add › | ይመዝግቡ › | ctaRecord: { en: 'Add ›', am: 'ይመዝግቡ ›' }, |
| `src/labels/settings.js:19` | [DRAFT-REVIEWED-PENDING] | All set up | ሁሉም ተዋቅሯል | allSetUp: { en: 'All set up', am: 'ሁሉም ተዋቅሯል' }, |
| `src/labels/settings.js:20` | [DRAFT-REVIEWED-PENDING] | Details | ተጨማሪ | details: { en: 'Details', am: 'ተጨማሪ' }, |
| `src/labels/settings.js:21` | [DRAFT-REVIEWED-PENDING] | Shop | ሱቅ | shopFallback: { en: 'Shop', am: 'ሱቅ' }, |
| `src/labels/settings.js:27` | [DRAFT-REVIEWED-PENDING] | ‹fn› ({ done, total }) | ‹fn› ({ done, total }) | en: ({ done, total }) => `${done} of ${total} set up`, |
| `src/labels/settings.js:32` | [DRAFT-REVIEWED-PENDING] | Unlimited staff members | ያልተገደበ ሰራተኞች | plusStaff: { en: 'Unlimited staff members', am: 'ያልተገደበ ሰራተኞች' }, |
| `src/labels/settings.js:33` | [DRAFT-REVIEWED-PENDING] | Unlimited monthly transactions | ያልተገደበ ወርሃዊ ግብይቶች | plusTx: { en: 'Unlimited monthly transactions', am: 'ያልተገደበ ወርሃዊ ግብይቶች' }, |
| `src/labels/settings.js:34` | [DRAFT-REVIEWED-PENDING] | Advanced reports & analytics | የላቀ ሪፖርቶች እና ትንታኔ | plusReports: { en: 'Advanced reports & analytics', am: 'የላቀ ሪፖርቶች እና ትንታኔ' }, |
| `src/labels/settings.js:35` | [DRAFT-REVIEWED-PENDING] | Multi-shop management | ባለብዙ ሱቅ አስተዳደር | plusMulti: { en: 'Multi-shop management', am: 'ባለብዙ ሱቅ አስተዳደር' }, |
| `src/labels/settings.js:36` | [DRAFT-REVIEWED-PENDING] | Priority support | ቅድሚያ ድጋፍ | plusSupport: { en: 'Priority support', am: 'ቅድሚያ ድጋፍ' }, |
| `src/labels/settings.js:37` | [DRAFT-REVIEWED-PENDING] | Free Plan | ነፃ ፕላን | freeTitle: { en: 'Free Plan', am: 'ነፃ ፕላን' }, |
| `src/labels/settings.js:38` | [DRAFT-REVIEWED-PENDING] | Limited staff and reports | የሰራተኞች እና የሪፖርት ገደቦች አሉ | freeSubtitle: { en: 'Limited staff and reports', am: 'የሰራተኞች እና የሪፖርት ገደቦች አሉ' }, |
| `src/labels/settings.js:39` | [DRAFT-REVIEWED-PENDING] | Staff | ሰራተኞች | staffLabel: { en: 'Staff', am: 'ሰራተኞች' }, |
| `src/labels/settings.js:40` | [DRAFT-REVIEWED-PENDING] | Monthly tx | ወርሃዊ ግብይቶች | txLabel: { en: 'Monthly tx', am: 'ወርሃዊ ግብይቶች' }, |
| `src/labels/settings.js:41` | [DRAFT-REVIEWED-PENDING] | Upgrade to Plus | ወደ Plus አሻሽል | upgradeCta: { en: 'Upgrade to Plus', am: 'ወደ Plus አሻሽል' }, |
| `src/labels/settings.js:43` | [DRAFT-REVIEWED-PENDING] | Upgrade Now | ወደ Plus አሻሽል | upgradeNow: { en: 'Upgrade Now', am: 'ወደ Plus አሻሽል' }, |
| `src/labels/settings.js:44` | [DRAFT-REVIEWED-PENDING] | Upgrading... | በመስራት ላይ... | upgrading: { en: 'Upgrading...', am: 'በመስራት ላይ...' }, |
| `src/labels/settings.js:45` | [DRAFT-REVIEWED-PENDING] | Upgraded to Gebya Plus! 🎉 | ወደ Gebya Plus ተሻሽሏል! 🎉 | upgradedToast: { en: 'Upgraded to Gebya Plus! 🎉', am: 'ወደ Gebya Plus ተሻሽሏል! 🎉' }, |
| `src/labels/settings.js:46` | [DRAFT-REVIEWED-PENDING] | Something went wrong | እባክዎ እንደገና ይሞክሩ | upgradeFailedToast: { en: 'Something went wrong', am: 'እባክዎ እንደገና ይሞክሩ' }, |
| `src/labels/settings.js:47` | [DRAFT-REVIEWED-PENDING] | Unlock everything and scale your business | ሁሉንም ገደቦች ይክፈቱ እና የንግድዎን አቅም ይጨምሩ | modalTagline: { en: 'Unlock everything and scale your business', am: 'ሁሉንም ገደቦች ይክፈቱ እና የንግድዎን አቅም ይጨምሩ' }, |
| `src/labels/settings.js:48` | [DRAFT-REVIEWED-PENDING] | Tied to this device. No payment is taken. | ከዚህ ስልክ ጋር የተያያዘ ነው። ምንም ክፍያ አይጠየቅም። | deviceNote: { en: 'Tied to this device. No payment is taken.', am: 'ከዚህ ስልክ ጋር የተያያዘ ነው። ምንም ክፍያ አይጠየቅም።' }, |
| `src/labels/shared.js:16` | [DRAFT-REVIEWED-PENDING] | birr | ብር | sign: { en: 'birr', am: 'ብር' }, |
| `src/labels/transactions.js:12` | [DRAFT-REVIEWED-PENDING] | + Sale | + ሽያጭ | sale: { en: '+ Sale', am: '+ ሽያጭ' },            // L69, L72 (fallback) |
| `src/labels/transactions.js:13` | [DRAFT-REVIEWED-PENDING] | − Expense | − ወጪ | expense: { en: '− Expense', am: '− ወጪ' },       // L71 (Unicode minus U+2212) |
| `src/labels/transactions.js:14` | [DRAFT-REVIEWED-PENDING] | ↻ Credit | ↻ ዱቤ | credit: { en: '↻ Credit', am: '↻ ዱቤ' },        // L70 (Unicode arrow U+21BB) |
| `src/labels/transactions.js:19` | [DRAFT-REVIEWED-PENDING] | Save Credit | ዱቤ አስቀምጥ | credit: { en: 'Save Credit', am: 'ዱቤ አስቀምጥ' },   // L94 |
| `src/labels/transactions.js:20` | [DRAFT-REVIEWED-PENDING] | Save Expense | ወጪ አስቀምጥ | expense: { en: 'Save Expense', am: 'ወጪ አስቀምጥ' },  // L96 |
| `src/labels/transactions.js:21` | [DRAFT-REVIEWED-PENDING] | Save Sale | ሽያጭ አስቀምጥ | sale: { en: 'Save Sale', am: 'ሽያጭ አስቀምጥ' },      // L97 |
| `src/labels/transactions.js:25` | [DRAFT-REVIEWED-PENDING] | Save | አስቀምጥ | saveButtonDefault: { en: 'Save', am: 'አስቀምጥ' },  // L97 default branch (photos.length===0, not credit/expense) |
| `src/labels/transactions.js:29` | [DRAFT-REVIEWED-PENDING] | e.g. Abebe... | ለምሳሌ አበበ… | credit: { en: 'e.g. Abebe...', am: 'ለምሳሌ አበበ…' },  // L84 |
| `src/labels/transactions.js:30` | [DRAFT-REVIEWED-PENDING] | Add details... | ዝርዝሩን ይመዝቡ... | expense: { en: 'Add details...', am: 'ዝርዝሩን ይመዝቡ...' },  // L86 |
| `src/labels/transactions.js:31` | [DRAFT-REVIEWED-PENDING] | Add details... | ዝርዝሩን ይመዝቡ... | sale: { en: 'Add details...', am: 'ዝርዝሩን ይመዝቡ...' },    // L87 (same bytes as expense) |
| `src/labels/transactions.js:34` | [DRAFT-REVIEWED-PENDING] | NAME | ስም | credit: { en: 'NAME', am: 'ስም' },                                  // L90 |
| `src/labels/transactions.js:35` | [DRAFT-REVIEWED-PENDING] | Item / Service (Optional) | ዕቃ / አገልግሎት (አማራጭ) | sale: { en: 'Item / Service (Optional)', am: 'ዕቃ / አገልግሎት (አማራጭ)' },  // L91 |
| `src/labels/transactions.js:39` | [DRAFT-REVIEWED-PENDING] | You can attach up to 3 photos | 3 ፎቶዎች ሙሉ በሙሉ ተያዝዋል | photoLimit: { en: 'You can attach up to 3 photos', am: '3 ፎቶዎች ሙሉ በሙሉ ተያዝዋል' },  // L183 |
| `src/labels/transactions.js:43` | [DRAFT-REVIEWED-PENDING] | Cash | ጥሬ | cash: { en: 'Cash', am: 'ጥሬ' },          // L161 |
| `src/labels/transactions.js:44` | [DRAFT-REVIEWED-PENDING] | Credit | ዱቤ | credit: { en: 'Credit', am: 'ዱቤ' },       // L163 |

## 5. Inline component strings

Every Amharic string rendered directly from a component, store or util — not from the dictionary. These are the bulk of the app's user-facing copy.

| Shape | Entries | Note |
| --- | --- | --- |
| `inline-ternary` | 775 | `lang === 'am' ? '…' : '…'` — both halves live at the call site. |
| `t-helper` | 311 | `t('EN', 'AM')` — the newer local helper; same problem, different syntax. |
| `locale-object` | 147 | `{ en, am }` object literal at the call site. |
| `data-row` | 0 | Static data rows such as the bank list. |
| `amharic-only` | 608 | **No English sibling on the line** — Amharic-only literal, or a template/interpolated string. |

### 5.1 Amharic-only strings (no English anchor on the line)

These carry the most review risk: without an English sibling the reviewer must work from the surrounding code to know what the string is supposed to say.

| Anchor | Status | Screen | Amharic | Raw source |
| --- | --- | --- | --- | --- |
| `src/components/AdminPortal.jsx:30` | [NEVER-REVIEWED] | Admin | አጠቃላይ | { id: 'overview', label: 'Overview', am: 'አጠቃላይ' }, |
| `src/components/AdminPortal.jsx:31` | [NEVER-REVIEWED] | Admin | ሱቃች | { id: 'shops', label: 'Shops', am: 'ሱቃች' }, |
| `src/components/AdminPortal.jsx:32` | [NEVER-REVIEWED] | Admin | ጥርጣሬዎች | { id: 'frictions', label: 'Frictions', am: 'ጥርጣሬዎች' }, |
| `src/components/AdminPortal.jsx:33` | [NEVER-REVIEWED] | Admin | ባህሪያት | { id: 'features', label: 'Features', am: 'ባህሪያት' }, |
| `src/components/AdminPortal.jsx:34` | [NEVER-REVIEWED] | Admin | እርምጃዎች | { id: 'actions', label: 'Actions', am: 'እርምጃዎች' }, |
| `src/components/AdminPortal.jsx:35` | [NEVER-REVIEWED] | Admin | እንቅስቃሴ | { id: 'activity', label: 'Activity', am: 'እንቅስቃሴ' }, |
| `src/components/AdminPortal.jsx:36` | [NEVER-REVIEWED] | Admin | ቡድን | { id: 'team', label: 'Team', am: 'ቡድን' }, |
| `src/components/AdminShopDetail.jsx:282` | [NEVER-REVIEWED] | Admin | ${rate}% ${l === 'am' ? 'በወቅቱ' : 'on time'} | {rate == null ? '—' : `${rate}% ${l === 'am' ? 'በወቅቱ' : 'on time'}`} |
| `src/components/AdminShopDetail.jsx:445` | [NEVER-REVIEWED] | Admin | ${l === 'am' ? 'ይሰራል' : 'Enabled'} · ${shop.comms.smsUsed}/${shop.comms.smsLimit} ${l === 'am' ? 'የተጠቀመ' : 'used'} | <CommsRow label={l === 'am' ? 'SMS (Ethio Telecom)' : 'SMS (Ethio Telecom)'} value={shop.comms.smsEnabled ? `${l === 'am' ? 'ይሰራል' : 'Enabled'} · ${shop.comms.smsUsed}/${shop.comms.smsLimit} ${l === 'am' ? 'የተጠቀመ' : 'used'}` : (l === 'am' ? 'ዝጋውነት' : 'Disabled')} tone={shop.comms.smsEnabled ? 'green' : 'amber'} /> |
| `src/components/AppHeader.jsx:64` | [NEVER-REVIEWED] | App shell | እየመዘገቡ ያሉት | {T('Recording as', 'እየመዘገቡ ያሉት')} {currentActorLabel \|\| 'Owner'} |
| `src/components/AppHeader.jsx:81` | [NEVER-REVIEWED] | App shell | ተጠቃሚ ቀይር | {T('Switch actor', 'ተጠቃሚ ቀይር')} |
| `src/components/AppHeader.jsx:93` | [NEVER-REVIEWED] | App shell | ባለቤት | <div className="text-[11px] text-gray-500">{T('Owner', 'ባለቤት')}</div> |
| `src/components/AppShell.jsx:907` | [NEVER-REVIEWED] | Other | የዚህ ወር ${entitlements.max_transactions_per_month} ግብይቶች ተደርሰዋል። Plus ለማግኘት ቅንብሮች → ገንዘብ ይመልከቱ። | ? `የዚህ ወር ${entitlements.max_transactions_per_month} ግብይቶች ተደርሰዋል። Plus ለማግኘት ቅንብሮች → ገንዘብ ይመልከቱ።` |
| `src/components/AppShell.jsx:2146` | [NEVER-REVIEWED] | Other | —— Gebya ገበያ | '—— Gebya ገበያ', |
| `src/components/AuthGate.jsx:62` | [NEVER-REVIEWED] | Auth & onboarding | ወደ ገበያ ይግቡ | title: 'ወደ ገበያ ይግቡ', |
| `src/components/AuthGate.jsx:63` | [NEVER-REVIEWED] | Auth & onboarding | መረጃዎን በሁሉም መሳሪያዎች ላይ ለማቀነስ የሱቅዎን ስልክ ቁጥር ያስገቡ | subtitle: 'መረጃዎን በሁሉም መሳሪያዎች ላይ ለማቀነስ የሱቅዎን ስልክ ቁጥር ያስገቡ', |
| `src/components/AuthGate.jsx:64` | [VERIFIED] | Auth & onboarding | ስልክ ቁጥር | phoneLabel: 'ስልክ ቁጥር', |
| `src/components/AuthGate.jsx:66` | [NEVER-REVIEWED] | Auth & onboarding | ቀጥል | continue: 'ቀጥል', |
| `src/components/AuthGate.jsx:67` | [NEVER-REVIEWED] | Auth & onboarding | የተላከውን ኮድ ያስገቡ | otpLabel: 'የተላከውን ኮድ ያስገቡ', |
| `src/components/AuthGate.jsx:68` | [NEVER-REVIEWED] | Auth & onboarding | 6 አኃዝ ኮድ | otpPlaceholder: '6 አኃዝ ኮድ', |
| `src/components/AuthGate.jsx:69` | [NEVER-REVIEWED] | Auth & onboarding | ያረጋግጡ | verify: 'ያረጋግጡ', |
| `src/components/AuthGate.jsx:70` | [NEVER-REVIEWED] | Auth & onboarding | ኮድ እንደገና ይላኩ | resend: 'ኮድ እንደገና ይላኩ', |
| `src/components/AuthGate.jsx:71` | [VERIFIED] | Auth & onboarding | ተመለስ | back: 'ተመለስ', |
| `src/components/AuthGate.jsx:72` | [NEVER-REVIEWED] | Auth & onboarding | በደመና ሳይሆን ይጠቀሙ | skip: 'በደመና ሳይሆን ይጠቀሙ', |
| `src/components/AuthGate.jsx:73` | [NEVER-REVIEWED] | Auth & onboarding | መረጃዎ በዚህ ስልክ ላይ ብቻ ይቀመጣል | skipHint: 'መረጃዎ በዚህ ስልክ ላይ ብቻ ይቀመጣል', |
| `src/components/AuthGate.jsx:74` | [NEVER-REVIEWED] | Auth & onboarding | የሚሰራ የኢትዮጵያ ስልክ ቁጥር ያስገቡ | invalidPhone: 'የሚሰራ የኢትዮጵያ ስልክ ቁጥር ያስገቡ', |
| `src/components/AuthGate.jsx:75` | [NEVER-REVIEWED] | Auth & onboarding | ኮድ ተላክ! ቴሌግራም ያረጋግጡ | otpSent: 'ኮድ ተላክ! ቴሌግራም ያረጋግጡ', |
| `src/components/AuthGate.jsx:76` | [NEVER-REVIEWED] | Auth & onboarding | ኮድ ተላክ! የጽሑፍ መልእክትዎን ያረጋግጡ | otpSentSms: 'ኮድ ተላክ! የጽሑፍ መልእክትዎን ያረጋግጡ', |
| `src/components/AuthGate.jsx:77` | [NEVER-REVIEWED] | Auth & onboarding | ኮዱን አሁን መላክ አልቻልንም። እባክዎ ከጥቂት ጊዜ በኋላ ይደጉሙ። | deliveryFailed: 'ኮዱን አሁን መላክ አልቻልንም። እባክዎ ከጥቂት ጊዜ በኋላ ይደጉሙ።', |
| `src/components/AuthGate.jsx:78` | [NEVER-REVIEWED] | Auth & onboarding | ቴሌግራም የለዎትም? ከዚህ በታች ያለውን ይጠቀሙ | noTelegram: 'ቴሌግራም የለዎትም? ከዚህ በታች ያለውን ይጠቀሙ', |
| `src/components/AuthGate.jsx:79` | [NEVER-REVIEWED] | Auth & onboarding | በተሳካ ሁኔታ ገብተዋል | loginSuccess: 'በተሳካ ሁኔታ ገብተዋል', |
| `src/components/AuthGate.jsx:80` | [NEVER-REVIEWED] | Auth & onboarding | ችግር ተፈጥሯል። እባክዎ ይደጉሙ። | genericError: 'ችግር ተፈጥሯል። እባክዎ ይደጉሙ።', |
| `src/components/AuthGate.jsx:81` | [NEVER-REVIEWED] | Auth & onboarding | የጋበዛ ኮድ አለዎት? | inviteTitle: 'የጋበዛ ኮድ አለዎት?', |
| `src/components/AuthGate.jsx:82` | [NEVER-REVIEWED] | Auth & onboarding | የሱቅ ባለቤት የሰጠዎትን ኮድ ያስገቡ | inviteSubtitle: 'የሱቅ ባለቤት የሰጠዎትን ኮድ ያስገቡ', |
| `src/components/AuthGate.jsx:83` | [NEVER-REVIEWED] | Auth & onboarding | ኮዱን እዚህ ያስገቡ | invitePlaceholder: 'ኮዱን እዚህ ያስገቡ', |
| `src/components/AuthGate.jsx:84` | [NEVER-REVIEWED] | Auth & onboarding | ሱቁን ይቀላቀሉ | joinShop: 'ሱቁን ይቀላቀሉ', |
| `src/components/AuthGate.jsx:85` | [NEVER-REVIEWED] | Auth & onboarding | ኮዱ ልክ አይደለም ወይም ጊዜው አልፏል | invalidInvite: 'ኮዱ ልክ አይደለም ወይም ጊዜው አልፏል', |
| `src/components/AuthGate.jsx:86` | [NEVER-REVIEWED] | Auth & onboarding | ሱቁን ተቀላቅለዋል! እያስገባንዎት ነው... | inviteJoined: 'ሱቁን ተቀላቅለዋል! እያስገባንዎት ነው...', |
| `src/components/AuthGate.jsx:87` | [NEVER-REVIEWED] | Auth & onboarding | በመጀመሪያ ይግቡ ከዚያ ኮዱን ይጠቀሙ | signInFirst: 'በመጀመሪያ ይግቡ ከዚያ ኮዱን ይጠቀሙ', |
| `src/components/CameraCapture.jsx:175` | [NEVER-REVIEWED] | Other | ከማከማቻ ፎቶ ይምረጡ ወይም በቅንብሮች ውስጥ የካሜራ ፍቃድ ይፍቀዱ። | ? 'ከማከማቻ ፎቶ ይምረጡ ወይም በቅንብሮች ውስጥ የካሜራ ፍቃድ ይፍቀዱ።' |
| `src/components/CreditTab.jsx:61` | [NEVER-REVIEWED] | Other | ${remindable.length} እያስታወስን · ${skipped} ተዘለለ (ስልክ የለም) | ? `${remindable.length} እያስታወስን · ${skipped} ተዘለለ (ስልክ የለም)` |
| `src/components/CustomerDetail.jsx:581` | [NEVER-REVIEWED] | Customers | መዝገብ | {lang === 'am' ? 'መዝገብ' : plural(Number(customer.transaction_count), 'entry', 'entries')} |
| `src/components/CustomerDetail.jsx:617` | [NEVER-REVIEWED] | Customers | ራስ-ሰር ማስታወሻ የ Plus ምርቅ ነው — ከፈለጉ በኩል ማስታወሻ ይሠራል። | ? 'ራስ-ሰር ማስታወሻ የ Plus ምርቅ ነው — ከፈለጉ በኩል ማስታወሻ ይሠራል።' |
| `src/components/CustomerDetail.jsx:871` | [NEVER-REVIEWED] | Customers | የጠበቀው ቀን አልፏል — ${formatEthiopian(promiseDateVal)} | ? `የጠበቀው ቀን አልፏል — ${formatEthiopian(promiseDateVal)}` |
| `src/components/CustomerDetail.jsx:876` | [NEVER-REVIEWED] | Customers | እስከ ${formatEthiopian(promiseDateVal)} ይከፍላል ብሏል | ? `እስከ ${formatEthiopian(promiseDateVal)} ይከፍላል ብሏል` |
| `src/components/CustomerDetail.jsx:1303` | [NEVER-REVIEWED] | Customers | በደህንነት ይቀመጣል። መጠኖች በራስ ሰር ይደብቃሉ። | ? 'በደህንነት ይቀመጣል። መጠኖች በራስ ሰር ይደብቃሉ።' |
| `src/components/CustomerDetail.jsx:1324` | [NEVER-REVIEWED] | Customers | "${customer.display_name}" አርክስ?${hasBalance ? | ? `"${customer.display_name}" አርክስ?${hasBalance ? ` ይህ ደንበኛ ${formatCurrency(balance, lang)} ዕዳ አለበት።` : ''}` |
| `src/components/CustomerDetail.jsx:1329` | [NEVER-REVIEWED] | Customers | የአርክስ መዝገቦች ለታሪክ ይቀመጣሉ። | ? 'የአርክስ መዝገቦች ለታሪክ ይቀመጣሉ።' |
| `src/components/CustomerForm.jsx:110` | [NEVER-REVIEWED] | Customers | ስም ብቻ ግዴታ ነው። ሌላው ሁሉ አማራጭ። | ? 'ስም ብቻ ግዴታ ነው። ሌላው ሁሉ አማራጭ።' |
| `src/components/CustomerForm.jsx:322` | [NEVER-REVIEWED] | Customers | ስልክ 9 ወይም 7 ይጀምር — 9 አኃዝ መሆን አለበት | ? 'ስልክ 9 ወይም 7 ይጀምር — 9 አኃዝ መሆን አለበት' |
| `src/components/CustomerForm.jsx:329` | [NEVER-REVIEWED] | Customers | በዘጠኝ ወይም ሰባት የሚጀምር 9 አኃዝ | ? 'በዘጠኝ ወይም ሰባት የሚጀምር 9 አኃዝ' |
| `src/components/CustomerReminderHistory.jsx:81` | [NEVER-REVIEWED] | Other | ${total} ማስታወሻ ተልኳል${lastSentLabel ? | ? `${total} ማስታወሻ ተልኳል${lastSentLabel ? ` · መጨረሻ: ${lastSentLabel}` : ''}` |
| `src/components/CustomerTelegramConnectSheet.jsx:212` | [NEVER-REVIEWED] | Other | ኮዱን ለ @ | ? ('ኮዱን ለ @' + (botUsername \|\| 'bot') + ' ይላኩ') |
| `src/components/CustomerTelegramConnectSheet.jsx:212` | [NEVER-REVIEWED] | Other | ይላኩ | ? ('ኮዱን ለ @' + (botUsername \|\| 'bot') + ' ይላኩ') |
| `src/components/CustomerTelegramConnectSheet.jsx:292` | [NEVER-REVIEWED] | Other | ደንበኛው በStart በኋላ በራስ ይታያል | ? 'ደንበኛው በStart በኋላ በራስ ይታያል' |
| `src/components/CustomerTransactionSheet.jsx:193` | [NEVER-REVIEWED] | Customers | ✏️ ክፍያ ማስተካከያ | ? (isPayment ? '✏️ ክፍያ ማስተካከያ' : '✏️ ዱቤ ማስተካከያ') |
| `src/components/CustomerTransactionSheet.jsx:193` | [NEVER-REVIEWED] | Customers | ✏️ ዱቤ ማስተካከያ | ? (isPayment ? '✏️ ክፍያ ማስተካከያ' : '✏️ ዱቤ ማስተካከያ') |
| `src/components/CustomerTransactionSheet.jsx:838` | [NEVER-REVIEWED] | Customers | እርስዎ ክፍያ ከዚህ በላይ ይኸውና የሚከፈለው መጠን ከ${fmt(currentBalance)} ዱቤ በላይ ነው። | ? `እርስዎ ክፍያ ከዚህ በላይ ይኸውና የሚከፈለው መጠን ከ${fmt(currentBalance)} ዱቤ በላይ ነው።` |
| `src/components/HandoverStatus.jsx:124` | [NEVER-REVIEWED] | Other | ሰራተኞች ገና አላስረከቡም — ይጠብቁ ወይም እራሳቸውን ይጠይቁ | ? 'ሰራተኞች ገና አላስረከቡም — ይጠብቁ ወይም እራሳቸውን ይጠይቁ' |
| `src/components/HeroStatus.jsx:22` | [NEVER-REVIEWED] | Other | ይህ ቀን ገና አልተዘጋም | ? 'ይህ ቀን ገና አልተዘጋም' |
| `src/components/InlineDatePicker.jsx:8` | [NEVER-REVIEWED] | Other | መስከረም | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/components/InlineDatePicker.jsx:8` | [NEVER-REVIEWED] | Other | ጥቅምት | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/components/InlineDatePicker.jsx:8` | [NEVER-REVIEWED] | Other | ኅዳር | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/components/InlineDatePicker.jsx:8` | [NEVER-REVIEWED] | Other | ታህሳስ | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/components/InlineDatePicker.jsx:8` | [NEVER-REVIEWED] | Other | ጥር | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/components/InlineDatePicker.jsx:8` | [NEVER-REVIEWED] | Other | የካቲት | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/components/InlineDatePicker.jsx:9` | [NEVER-REVIEWED] | Other | መጋቢት | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ', |
| `src/components/InlineDatePicker.jsx:9` | [NEVER-REVIEWED] | Other | ሚያዝያ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ', |
| `src/components/InlineDatePicker.jsx:9` | [NEVER-REVIEWED] | Other | ግንቦት | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ', |
| `src/components/InlineDatePicker.jsx:9` | [NEVER-REVIEWED] | Other | ሰኔ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ', |
| `src/components/InlineDatePicker.jsx:9` | [NEVER-REVIEWED] | Other | ሐምሌ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ', |
| `src/components/InlineDatePicker.jsx:9` | [NEVER-REVIEWED] | Other | ነሐሴ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ', |
| `src/components/InlineDatePicker.jsx:9` | [NEVER-REVIEWED] | Other | ጳጉሜ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ', |
| `src/components/InlineDatePicker.jsx:15` | [NEVER-REVIEWED] | Other | እሑድ | const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ']; |
| `src/components/InlineDatePicker.jsx:15` | [VERIFIED] | Other | ሰኞ | const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ']; |
| `src/components/InlineDatePicker.jsx:15` | [NEVER-REVIEWED] | Other | ማክሰኞ | const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ']; |
| `src/components/InlineDatePicker.jsx:15` | [VERIFIED] | Other | ረቡዕ | const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ']; |
| `src/components/InlineDatePicker.jsx:15` | [VERIFIED] | Other | ሐሙስ | const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ']; |
| `src/components/InlineDatePicker.jsx:15` | [VERIFIED] | Other | አርብ | const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ']; |
| `src/components/InlineDatePicker.jsx:15` | [VERIFIED] | Other | ቅዳሜ | const WEEKDAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ']; |
| `src/components/InlineDatePicker.jsx:18` | [NEVER-REVIEWED] | Other | እሑድ | am: ['እሑድ', 'ኞ', 'ማክሰ', 'ረቡዕ', 'ሐስ', 'ዓርብ', 'ቅ'], |
| `src/components/InlineDatePicker.jsx:18` | [NEVER-REVIEWED] | Other | ኞ | am: ['እሑድ', 'ኞ', 'ማክሰ', 'ረቡዕ', 'ሐስ', 'ዓርብ', 'ቅ'], |
| `src/components/InlineDatePicker.jsx:18` | [VERIFIED] | Other | ማክሰ | am: ['እሑድ', 'ኞ', 'ማክሰ', 'ረቡዕ', 'ሐስ', 'ዓርብ', 'ቅ'], |
| `src/components/InlineDatePicker.jsx:18` | [VERIFIED] | Other | ረቡዕ | am: ['እሑድ', 'ኞ', 'ማክሰ', 'ረቡዕ', 'ሐስ', 'ዓርብ', 'ቅ'], |
| `src/components/InlineDatePicker.jsx:18` | [NEVER-REVIEWED] | Other | ሐስ | am: ['እሑድ', 'ኞ', 'ማክሰ', 'ረቡዕ', 'ሐስ', 'ዓርብ', 'ቅ'], |
| `src/components/InlineDatePicker.jsx:18` | [NEVER-REVIEWED] | Other | ዓርብ | am: ['እሑድ', 'ኞ', 'ማክሰ', 'ረቡዕ', 'ሐስ', 'ዓርብ', 'ቅ'], |
| `src/components/InlineDatePicker.jsx:18` | [NEVER-REVIEWED] | Other | ቅ | am: ['እሑድ', 'ኞ', 'ማክሰ', 'ረቡዕ', 'ሐስ', 'ዓርብ', 'ቅ'], |
| `src/components/JoinPage.jsx:48` | [NEVER-REVIEWED] | Auth & onboarding | ${name} ይቀላቀሉ? | joinTitle: (name) => `${name} ይቀላቀሉ?`, |
| `src/components/JoinPage.jsx:49` | [NEVER-REVIEWED] | Auth & onboarding | በገበያ ይህን ሱቅ ለማስተዳደር ተጋብዘዋል። | joinSubtitle: 'በገበያ ይህን ሱቅ ለማስተዳደር ተጋብዘዋል።', |
| `src/components/JoinPage.jsx:50` | [VERIFIED] | Auth & onboarding | ስልክ ቁጥር | phoneLabel: 'ስልክ ቁጥር', |
| `src/components/JoinPage.jsx:52` | [NEVER-REVIEWED] | Auth & onboarding | ቀጥል | continue: 'ቀጥል', |
| `src/components/JoinPage.jsx:53` | [NEVER-REVIEWED] | Auth & onboarding | ወደ ቴሌግራም የተላከውን ኮድ ያስገቡ | otpLabel: 'ወደ ቴሌግራም የተላከውን ኮድ ያስገቡ', |
| `src/components/JoinPage.jsx:54` | [NEVER-REVIEWED] | Auth & onboarding | 6 አኃዝ ኮድ | otpPlaceholder: '6 አኃዝ ኮድ', |
| `src/components/JoinPage.jsx:55` | [NEVER-REVIEWED] | Auth & onboarding | ያረጋግጡ | verify: 'ያረጋግጡ', |
| `src/components/JoinPage.jsx:56` | [NEVER-REVIEWED] | Auth & onboarding | ኮድ እንደገና ይላኩ | resend: 'ኮድ እንደገና ይላኩ', |
| `src/components/JoinPage.jsx:57` | [VERIFIED] | Auth & onboarding | ተመለስ | back: 'ተመለስ', |
| `src/components/JoinPage.jsx:58` | [NEVER-REVIEWED] | Auth & onboarding | በተሳካ ሁኔታ ተቀላቅለዋል! | joined: 'በተሳካ ሁኔታ ተቀላቅለዋል!', |
| `src/components/JoinPage.jsx:59` | [NEVER-REVIEWED] | Auth & onboarding | አስቀድመው አባል ናችሁ። | alreadyMember: 'አስቀድመው አባል ናችሁ።', |
| `src/components/JoinPage.jsx:60` | [NEVER-REVIEWED] | Auth & onboarding | የሚሰራ የኢትዮጵያ ስልክ ቁጥር ያስገቡ | invalidPhone: 'የሚሰራ የኢትዮጵያ ስልክ ቁጥር ያስገቡ', |
| `src/components/JoinPage.jsx:61` | [NEVER-REVIEWED] | Auth & onboarding | ኮድ ተላከ! ቴሌግራም ያረጋግጡ | otpSent: 'ኮድ ተላከ! ቴሌግራም ያረጋግጡ', |
| `src/components/JoinPage.jsx:62` | [NEVER-REVIEWED] | Auth & onboarding | ኮድ ተላከ! የጽሑፍ መልእክትዎን ያረጋግጡ | otpSentSms: 'ኮድ ተላከ! የጽሑፍ መልእክትዎን ያረጋግጡ', |
| `src/components/JoinPage.jsx:63` | [NEVER-REVIEWED] | Auth & onboarding | ኮዱን አሁን መላክ አልቻልንም። እባክዎ ከጥቂት ጊዜ በኋላ ይደጉሙ። | deliveryFailed: 'ኮዱን አሁን መላክ አልቻልንም። እባክዎ ከጥቂት ጊዜ በኋላ ይደጉሙ።', |
| `src/components/JoinPage.jsx:64` | [NEVER-REVIEWED] | Auth & onboarding | ችግር ተፈጥሯል። እባክዎ ይደጉሙ። | genericError: 'ችግር ተፈጥሯል። እባክዎ ይደጉሙ።', |
| `src/components/JoinPage.jsx:65` | [NEVER-REVIEWED] | Auth & onboarding | ይህ ጥሪ ጊዜው አልፎበታል። አዲስ ለመጠየቅ የባለቤቱን ይጠይቁ። | expired: 'ይህ ጥሪ ጊዜው አልፎበታል። አዲስ ለመጠየቅ የባለቤቱን ይጠይቁ።', |
| `src/components/JoinPage.jsx:66` | [NEVER-REVIEWED] | Auth & onboarding | ይህ ጥሪ ተሰርዟል። | revoked: 'ይህ ጥሪ ተሰርዟል።', |
| `src/components/JoinPage.jsx:67` | [NEVER-REVIEWED] | Auth & onboarding | ይህ ጥሪ ቀድሞውኑ ጥቅም ላይ ውሏል። | alreadyUsed: 'ይህ ጥሪ ቀድሞውኑ ጥቅም ላይ ውሏል።', |
| `src/components/JoinPage.jsx:68` | [NEVER-REVIEWED] | Auth & onboarding | አስቀድሞ ለሌላ ቢዝነስ ተመዝግበዋል። | differentBusiness: 'አስቀድሞ ለሌላ ቢዝነስ ተመዝግበዋል።', |
| `src/components/JoinPage.jsx:69` | [NEVER-REVIEWED] | Auth & onboarding | ጥሪ አልተገኘም። | notFound: 'ጥሪ አልተገኘም።', |
| `src/components/JoinPage.jsx:70` | [NEVER-REVIEWED] | Auth & onboarding | እየዞሩ ነው... | redirecting: 'እየዞሩ ነው...', |
| `src/components/JoinPage.jsx:71` | [NEVER-REVIEWED] | Auth & onboarding | ይቅርታ | sorry: 'ይቅርታ', |
| `src/components/JoinPage.jsx:72` | [NEVER-REVIEWED] | Auth & onboarding | ወደ ገበያ ይሂዱ | goToGebya: 'ወደ ገበያ ይሂዱ', |
| `src/components/JoinPage.jsx:73` | [NEVER-REVIEWED] | Auth & onboarding | ካሸር | cashier: 'ካሸር', |
| `src/components/JoinPage.jsx:74` | [NEVER-REVIEWED] | Auth & onboarding | ተመልካች | viewer: 'ተመልካች', |
| `src/components/MembersPanel.jsx:105` | [NEVER-REVIEWED] | Other | ስህተት | <p className="text-[11px] mt-2 font-bold" style={{ color: feedback.startsWith('Error') \|\| feedback.startsWith('ስህተት') ? 'var(--color-danger-text)' : 'var(--color-success-text)' }}> |
| `src/components/MoneyFlowBar.jsx:37` | [NEVER-REVIEWED] | Other | ጥሬ ${formatCurrency(cash, lang)}፣ ዲጂታል ${formatCurrency(digital, lang)}፣ ዱቤ ${formatCurrency(owed, lang)} | ? `ጥሬ ${formatCurrency(cash, lang)}፣ ዲጂታል ${formatCurrency(digital, lang)}፣ ዱቤ ${formatCurrency(owed, lang)}` |
| `src/components/NotificationPanel.jsx:241` | [NEVER-REVIEWED] | Other | ሰራተኞች ሲያመለኩ በስልክዎ ላይ ይታያቸዋል | ? 'ሰራተኞች ሲያመለኩ በስልክዎ ላይ ይታያቸዋል' |
| `src/components/NotificationPanel.jsx:278` | [NEVER-REVIEWED] | Other | ሰራተኞች ስለ ሽያጭ እና ክፍያ ሲያመለኩ እዚህ ይታያቸዋል | ? 'ሰራተኞች ስለ ሽያጭ እና ክፍያ ሲያመለኩ እዚህ ይታያቸዋል' |
| `src/components/OfflineStatusStrip.jsx:29` | [NEVER-REVIEWED] | App shell | ${pendingCount} ${lang === 'am' ? 'ሪከርድ' : 'record'}${pendingCount !== 1 ? 's' : ''} | detail = `${pendingCount} ${lang === 'am' ? 'ሪከርድ' : 'record'}${pendingCount !== 1 ? 's' : ''}`; |
| `src/components/OfflineStatusStrip.jsx:94` | [NEVER-REVIEWED] | App shell | ${lang === 'am' ? 'ሁከት ተፈጠረ' : 'Sync conflict'} · ${conflictWarningText(conflictWarning, lang)} | {isPendingNotice ? conflictWarningText(conflictWarning, lang) : `${lang === 'am' ? 'ሁከት ተፈጠረ' : 'Sync conflict'} · ${conflictWarningText(conflictWarning, lang)}`} |
| `src/components/PartialPaymentSheet.jsx:31` | [VERIFIED] | Other | ተመለስ | back: 'ተመለስ', |
| `src/components/PartialPaymentSheet.jsx:32` | [NEVER-REVIEWED] | Other | ½ ከፊል ክፍያ | title: '½ ከፊል ክፍያ', |
| `src/components/PartialPaymentSheet.jsx:33` | [NEVER-REVIEWED] | Other | ጠቅላላ መጠን | totalAmount: 'ጠቅላላ መጠን', |
| `src/components/PartialPaymentSheet.jsx:34` | [VERIFIED] | Other | ብር | totalUnit: 'ብር', |
| `src/components/PartialPaymentSheet.jsx:35` | [VERIFIED] | Other | የተቀበሉት መጠን | amountReceived: 'የተቀበሉት መጠን', |
| `src/components/PartialPaymentSheet.jsx:36` | [VERIFIED] | Other | ብር | inputUnit: 'ብር', |
| `src/components/PartialPaymentSheet.jsx:37` | [NEVER-REVIEWED] | Other | ቀሪ ዱቤ | remainingDubie: 'ቀሪ ዱቤ', |
| `src/components/PartialPaymentSheet.jsx:38` | [VERIFIED] | Other | ብር | remainingUnit: 'ብር', |
| `src/components/PartialPaymentSheet.jsx:39` | [NEVER-REVIEWED] | Other | የተቀበሉት ሙሉ ነው — "ሙሉ" ይምረጡ | fullReceivedWarning: 'የተቀበሉት ሙሉ ነው — "ሙሉ" ይምረጡ', |
| `src/components/PartialPaymentSheet.jsx:40` | [NEVER-REVIEWED] | Other | የተቀበሉት እንዴት ተከፈለ? | howPaid: 'የተቀበሉት እንዴት ተከፈለ?', |
| `src/components/PartialPaymentSheet.jsx:41` | [VERIFIED] | Other | ብር | viaUnit: 'ብር', |
| `src/components/PartialPaymentSheet.jsx:42` | [VERIFIED] | Other | በ | via: 'በ', |
| `src/components/PartialPaymentSheet.jsx:43` | [NEVER-REVIEWED] | Other | ደንበኛ (ለቀሪው ዱቤ) | customerLabel: 'ደንበኛ (ለቀሪው ዱቤ)', |
| `src/components/PartialPaymentSheet.jsx:44` | [NEVER-REVIEWED] | Other | ስም ይተይቡ... | customerPlaceholder: 'ስም ይተይቡ...', |
| `src/components/PartialPaymentSheet.jsx:45` | [VERIFIED] | Other | ዱቤ | balanceShort: 'ዱቤ', |
| `src/components/PartialPaymentSheet.jsx:46` | [NEVER-REVIEWED] | Other | እንደ አዲስ ደንበኛ አክል | addAsNewCustomer: 'እንደ አዲስ ደንበኛ አክል', |
| `src/components/PartialPaymentSheet.jsx:47` | [NEVER-REVIEWED] | Other | ደንበኛ አልተገኘም | noCustomerFound: 'ደንበኛ አልተገኘም', |
| `src/components/PartialPaymentSheet.jsx:48` | [VERIFIED] | Other | አክል | add: 'አክል', |
| `src/components/PartialPaymentSheet.jsx:49` | [NEVER-REVIEWED] | Other | የቀሪው መክፈያ ቀን | dueDateLabel: 'የቀሪው መክፈያ ቀን', |
| `src/components/PartialPaymentSheet.jsx:50` | [NEVER-REVIEWED] | Other | አማራጭ | optional: 'አማራጭ', |
| `src/components/PartialPaymentSheet.jsx:51` | [NEVER-REVIEWED] | Other | ምረጥ | pick: 'ምረጥ', |
| `src/components/PartialPaymentSheet.jsx:52` | [NEVER-REVIEWED] | Other | ከላይ ደንበኛ ይምረጡ ወይም ያክሉ | selectOrAddCustomer: 'ከላይ ደንበኛ ይምረጡ ወይም ያክሉ', |
| `src/components/PartialPaymentSheet.jsx:53` | [NEVER-REVIEWED] | Other | በማስቀመጥ ላይ... | saving: 'በማስቀመጥ ላይ...', |
| `src/components/PartialPaymentSheet.jsx:54` | [NEVER-REVIEWED] | Other | ከፊል ክፍያ አስቀምጥ | save: 'ከፊል ክፍያ አስቀምጥ', |
| `src/components/PayPage.jsx:123` | [NEVER-REVIEWED] | Auth & onboarding | Powered by Gebya · የንግድ ማስታወሻ | poweredBy: 'Powered by Gebya · የንግድ ማስታወሻ', |
| `src/components/PayPage.jsx:136` | [NEVER-REVIEWED] | Auth & onboarding | ይክፈሉ ለ | title: 'ይክፈሉ ለ', |
| `src/components/PayPage.jsx:137` | [NEVER-REVIEWED] | Auth & onboarding | መክፈል ያለቦት | youOwe: 'መክፈል ያለቦት', |
| `src/components/PayPage.jsx:138` | [VERIFIED] | Auth & onboarding | ብር | birr: 'ብር', |
| `src/components/PayPage.jsx:139` | [NEVER-REVIEWED] | Auth & onboarding | ከ | from: 'ከ', |
| `src/components/PayPage.jsx:140` | [NEVER-REVIEWED] | Auth & onboarding | ለዱቤ | forCredit: 'ለዱቤ', |
| `src/components/PayPage.jsx:141` | [NEVER-REVIEWED] | Auth & onboarding | በኢትዮጵያ በብዛት ጥቅም ላይ | popular: 'በኢትዮጵያ በብዛት ጥቅም ላይ', |
| `src/components/PayPage.jsx:142` | [VERIFIED] | Auth & onboarding | ባንክ ዝውውር | bankTransfer: 'ባንክ ዝውውር', |
| `src/components/PayPage.jsx:144` | [NEVER-REVIEWED] | Auth & onboarding | telebirr ይክፈቱ · ወይም *127# ይደውሉ | telebirrSubGeneric: 'telebirr ይክፈቱ · ወይም *127# ይደውሉ', |
| `src/components/PayPage.jsx:145` | [NEVER-REVIEWED] | Auth & onboarding | ለዚህ ስልክ በ telebirr ይላኩ · ወይም *127# | telebirrSubWithPhone: 'ለዚህ ስልክ በ telebirr ይላኩ · ወይም *127#', |
| `src/components/PayPage.jsx:146` | [NEVER-REVIEWED] | Auth & onboarding | ⭐ በብዛት | telebirrTag: '⭐ በብዛት', |
| `src/components/PayPage.jsx:148` | [NEVER-REVIEWED] | Auth & onboarding | CBE Mobile ይክፈቱ · ወይም *847# ይደውሉ | cbeSubGeneric: 'CBE Mobile ይክፈቱ · ወይም *847# ይደውሉ', |
| `src/components/PayPage.jsx:149` | [NEVER-REVIEWED] | Auth & onboarding | ለዚህ CBE Birr ስልክ ይላኩ · ወይም *847# | cbeSubWithPhone: 'ለዚህ CBE Birr ስልክ ይላኩ · ወይም *847#', |
| `src/components/PayPage.jsx:150` | [NEVER-REVIEWED] | Auth & onboarding | CBE ባንክ መለያ | cbeAccountLabel: 'CBE ባንክ መለያ', |
| `src/components/PayPage.jsx:152` | [NEVER-REVIEWED] | Auth & onboarding | Awash ይክፈቱ · ወይም *901# ይደውሉ | awashSubGeneric: 'Awash ይክፈቱ · ወይም *901# ይደውሉ', |
| `src/components/PayPage.jsx:153` | [NEVER-REVIEWED] | Auth & onboarding | ለዚህ Awash ስልክ ይላኩ · ወይም *901# | awashSubWithPhone: 'ለዚህ Awash ስልክ ይላኩ · ወይም *901#', |
| `src/components/PayPage.jsx:154` | [NEVER-REVIEWED] | Auth & onboarding | ሌላ ባንክ | bankName: 'ሌላ ባንክ', |
| `src/components/PayPage.jsx:155` | [NEVER-REVIEWED] | Auth & onboarding | ለመገናኘት | bankSubWithPhone: 'ለመገናኘት', |
| `src/components/PayPage.jsx:156` | [NEVER-REVIEWED] | Auth & onboarding | በአካል ይክፈሉ ወይም ሱቅ ቤት ይገናኙ | bankSubNoContact: 'በአካል ይክፈሉ ወይም ሱቅ ቤት ይገናኙ', |
| `src/components/PayPage.jsx:157` | [NEVER-REVIEWED] | Auth & onboarding | የመለያ ቁጥር | accountNumberLabel: 'የመለያ ቁጥር', |
| `src/components/PayPage.jsx:158` | [NEVER-REVIEWED] | Auth & onboarding | ቅዳ | copy: 'ቅዳ', |
| `src/components/PayPage.jsx:159` | [NEVER-REVIEWED] | Auth & onboarding | ተቀዳ! | copied: 'ተቀዳ!', |
| `src/components/PayPage.jsx:160` | [NEVER-REVIEWED] | Auth & onboarding | ለመደወል ይንኩ | tapToDial: 'ለመደወል ይንኩ', |
| `src/components/PayPage.jsx:161` | [NEVER-REVIEWED] | Auth & onboarding | 🔒 Gebya ገንዘብዎን አያይም። ለሱቁ በቀጥታ ይክፈሉ። | privacy: '🔒 Gebya ገንዘብዎን አያይም። ለሱቁ በቀጥታ ይክፈሉ።', |
| `src/components/PayPage.jsx:162` | [NEVER-REVIEWED] | Auth & onboarding | በ Gebya የተደገፈ · የንግድ ማስታወሻ | poweredBy: 'በ Gebya የተደገፈ · የንግድ ማስታወሻ', |
| `src/components/PayPage.jsx:163` | [NEVER-REVIEWED] | Auth & onboarding | ከፍያለሁ | iPaidTitle: 'ከፍያለሁ', |
| `src/components/PayPage.jsx:164` | [NEVER-REVIEWED] | Auth & onboarding | ክፍያ መላክዎን ለሱቅ ይንገሩ | iPaidSub: 'ክፍያ መላክዎን ለሱቅ ይንገሩ', |
| `src/components/PayPage.jsx:165` | [NEVER-REVIEWED] | Auth & onboarding | ሰላም፣ አሁን | iPaidMsgPrefix: 'ሰላም፣ አሁን', |
| `src/components/PayPage.jsx:166` | [NEVER-REVIEWED] | Auth & onboarding | ብር ለዱቤ ከፍያለሁ። እባክዎ ያረጋግጡ። | iPaidMsgSuffix: 'ብር ለዱቤ ከፍያለሁ። እባክዎ ያረጋግጡ።', |
| `src/components/PayPage.jsx:167` | [NEVER-REVIEWED] | Auth & onboarding | በቴሌግራም ላክ | iPaidViaTelegram: 'በቴሌግራም ላክ', |
| `src/components/PayPage.jsx:168` | [NEVER-REVIEWED] | Auth & onboarding | በSMS ላክ | iPaidViaSMS: 'በSMS ላክ', |
| `src/components/PayPage.jsx:169` | [NEVER-REVIEWED] | Auth & onboarding | ክፍያውን ጨርሰዋል? | iPaidConfirmTitle: 'ክፍያውን ጨርሰዋል?', |
| `src/components/PayPage.jsx:170` | [NEVER-REVIEWED] | Auth & onboarding | በትክክል ክፍያ ከላኩ ብቻ ይንኩ። ሱቁ ይነገራል። | iPaidConfirmBody: 'በትክክል ክፍያ ከላኩ ብቻ ይንኩ። ሱቁ ይነገራል።', |
| `src/components/PayPage.jsx:171` | [NEVER-REVIEWED] | Auth & onboarding | አዎ፣ ሱቁን አሳውቅ | iPaidConfirmYes: 'አዎ፣ ሱቁን አሳውቅ', |
| `src/components/PayPage.jsx:172` | [VERIFIED] | Auth & onboarding | ገና አይደለም | iPaidConfirmCancel: 'ገና አይደለም', |
| `src/components/PayPage.jsx:261` | [NEVER-REVIEWED] | Auth & onboarding | ይህ የክፍያ አገናኝ ልክ ያልሆነ ወይም ጊዜው ያለፈበት ነው። እባክዎ ከሱቁ አዲስ አገናኝ ይጠይቁ። | ? 'ይህ የክፍያ አገናኝ ልክ ያልሆነ ወይም ጊዜው ያለፈበት ነው። እባክዎ ከሱቁ አዲስ አገናኝ ይጠይቁ።' |
| `src/components/PayPage.jsx:264` | [NEVER-REVIEWED] | Auth & onboarding | የክፍያ መረጃን መጫን አልተቻለም። እባክዎ እንደገና ይሞክሩ። | ? 'የክፍያ መረጃን መጫን አልተቻለም። እባክዎ እንደገና ይሞክሩ።' |
| `src/components/PayPage.jsx:546` | [NEVER-REVIEWED] | Auth & onboarding | ሱቁ ተነገረ። ቀሪ ሂሳብዎ ሲረጋገጥ ይዘምናል። | ? 'ሱቁ ተነገረ። ቀሪ ሂሳብዎ ሲረጋገጥ ይዘምናል።' |
| `src/components/ProfitCard.jsx:199` | [NEVER-REVIEWED] | Other | በዚህ ስልክ ብቻ ይቀመጣል። ለማንም አንልክም። | ? 'በዚህ ስልክ ብቻ ይቀመጣል። ለማንም አንልክም።' |
| `src/components/RecoveryNudgeModal.jsx:21` | [NEVER-REVIEWED] | Other | ዳታዎ በዚህ ስልክ ላይ ብቻ ነው | const title = am ? 'ዳታዎ በዚህ ስልክ ላይ ብቻ ነው' : 'Your notebook lives on this phone'; |
| `src/components/RecoveryNudgeModal.jsx:23` | [NEVER-REVIEWED] | Other | ስልኩን ካጡት ወይም ከተጠገነ፣ ሁሉም መዝገቦችዎ ሊጠፉ ይችላሉ። የስልክ ቁጥርዎን በማከል ደህንነትዎን ያረጋግጡ። | ? 'ስልኩን ካጡት ወይም ከተጠገነ፣ ሁሉም መዝገቦችዎ ሊጠፉ ይችላሉ። የስልክ ቁጥርዎን በማከል ደህንነትዎን ያረጋግጡ።' |
| `src/components/RecoveryNudgeModal.jsx:26` | [NEVER-REVIEWED] | Other | ቁጥርዎን ሲጨምሩ ውሂብዎ ወደ ክላውድ ይቀመጣል፣ በማንኛውም ስልክ ማግኘት ይችላሉ። | ? 'ቁጥርዎን ሲጨምሩ ውሂብዎ ወደ ክላውድ ይቀመጣል፣ በማንኛውም ስልክ ማግኘት ይችላሉ።' |
| `src/components/RecoveryNudgeModal.jsx:28` | [NEVER-REVIEWED] | Other | ዳታዬን ደህንነቱን አረጋግጥ | const protectLabel = am ? 'ዳታዬን ደህንነቱን አረጋግጥ' : 'Keep my data safe'; |
| `src/components/RecoveryNudgeModal.jsx:29` | [NEVER-REVIEWED] | Other | በኋላ አስታውሰኝ | const snoozeLabel = am ? 'በኋላ አስታውሰኝ' : 'Remind me later'; |
| `src/components/RecoveryNudgeModal.jsx:31` | [NEVER-REVIEWED] | Other | ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ | const invalidMsg = am ? 'ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ' : 'Enter a valid Ethiopian phone number'; |
| `src/components/RecoveryNudgeModal.jsx:52` | [VERIFIED] | Other | ዝጋ | aria-label={am ? 'ዝጋ' : 'Close'} |
| `src/components/RecoveryNudgeModal.jsx:70` | [NEVER-REVIEWED] | Other | የስልክ ቁጥር | {am ? 'የስልክ ቁጥር' : 'Phone number'} |
| `src/components/ReminderSheet.jsx:227` | [NEVER-REVIEWED] | Other | መልዕክቱን ማርትዕ ይችላሉ። | ? 'መልዕክቱን ማርትዕ ይችላሉ።' |
| `src/components/ReminderSheet.jsx:296` | [NEVER-REVIEWED] | Other | ስልክ ወይም ቴሌግራም አልተመዘገበም። የደንበኛውን ገጽ ላይ መረጃ ይጨምሩ። | ? 'ስልክ ወይም ቴሌግራም አልተመዘገበም። የደንበኛውን ገጽ ላይ መረጃ ይጨምሩ።' |
| `src/components/ReminderSheet.jsx:303` | [NEVER-REVIEWED] | Other | መልዕክት በራስ ይላካል። | ? 'መልዕክት በራስ ይላካል።' |
| `src/components/report/SettlementSheet.jsx:383` | [NEVER-REVIEWED] | Settlements | · ${itemBreakdown.simpleSales} ${t('simple sale(s) without item details', 'ሽያጭ ያለ ዝርዝር')} | {itemBreakdown.simpleSales > 0 && ` · ${itemBreakdown.simpleSales} ${t('simple sale(s) without item details', 'ሽያጭ ያለ ዝርዝር')}`} |
| `src/components/report/SettlementSheet.jsx:423` | [NEVER-REVIEWED] | Settlements | ${t('Matched', 'ተመጣጣኚ')} ✓ | ? `${t('Matched', 'ተመጣጣኚ')} ✓` |
| `src/components/ReportView.jsx:407` | [NEVER-REVIEWED] | Reports & story | ልዩነት: ${fmt(variance)} ${variance > 0 ? 'ከፍተው' : 'ታመከ'} ✓ | ? `ልዩነት: ${fmt(variance)} ${variance > 0 ? 'ከፍተው' : 'ታመከ'} ✓` |
| `src/components/ReportView.jsx:474` | [NEVER-REVIEWED] | Reports & story | 🛒 ጠቅላላ ሽያጭ: ${H(metrics.totalSold)} | `🛒 ጠቅላላ ሽያጭ: ${H(metrics.totalSold)}`, |
| `src/components/ReportView.jsx:475` | [NEVER-REVIEWED] | Reports & story | 📤 ወጪ: ${H(metrics.spentToday)} | `📤 ወጪ: ${H(metrics.spentToday)}`, |
| `src/components/ReportView.jsx:476` | [NEVER-REVIEWED] | Reports & story | 💰 የዕዳ መሰብሰብ: ${H(metrics.creditCollected)} | `💰 የዕዳ መሰብሰብ: ${H(metrics.creditCollected)}`, |
| `src/components/ReportView.jsx:477` | [NEVER-REVIEWED] | Reports & story | 📝 አዲስ ዱቤ: ${H(metrics.newDubie)} | `📝 አዲስ ዱቤ: ${H(metrics.newDubie)}`, |
| `src/components/ReportView.jsx:478` | [NEVER-REVIEWED] | Reports & story | 💵 የሚጠበቅ ጥሬ ገንዘብ: ${H(metrics.cashExpected)} | `💵 የሚጠበቅ ጥሬ ገንዘብ: ${H(metrics.cashExpected)}`, |
| `src/components/ReportView.jsx:491` | [NEVER-REVIEWED] | Reports & story | 🏅 ብዙ የተሸጠ: ${top.name} · ${H(top.revenue)} | ? `🏅 ብዙ የተሸጠ: ${top.name} · ${H(top.revenue)}` |
| `src/components/ReportView.jsx:495` | [NEVER-REVIEWED] | Reports & story | —— Gebya ገበያ | lines.push('', '—— Gebya ገበያ'); |
| `src/components/ReportView.jsx:599` | [NEVER-REVIEWED] | Reports & story | 🌅 ${lang === 'am' ? 'ዛሬ' : 'Today'} | ['today', `🌅 ${lang === 'am' ? 'ዛሬ' : 'Today'}`], |
| `src/components/ReportView.jsx:600` | [NEVER-REVIEWED] | Reports & story | 📅 ${lang === 'am' ? 'ሳምንት' : 'Week'} | ['week', `📅 ${lang === 'am' ? 'ሳምንት' : 'Week'}`], |
| `src/components/ReportView.jsx:601` | [NEVER-REVIEWED] | Reports & story | 🗓 ${lang === 'am' ? 'ወር' : 'Month'} | ['month', `🗓 ${lang === 'am' ? 'ወር' : 'Month'}`], |
| `src/components/ReportView.jsx:602` | [NEVER-REVIEWED] | Reports & story | ✏️ ${lang === 'am' ? 'ብጁ' : 'Custom'} | ['custom', `✏️ ${lang === 'am' ? 'ብጁ' : 'Custom'}`], |
| `src/components/ReportView.jsx:628` | [NEVER-REVIEWED] | Reports & story | 👥 ${lang === 'am' ? 'ሁሉም' : 'Everyone'} | ['all', `👥 ${lang === 'am' ? 'ሁሉም' : 'Everyone'}`], |
| `src/components/ReportView.jsx:629` | [NEVER-REVIEWED] | Reports & story | 🧑 ${lang === 'am' ? 'ባለቤት' : 'Owner'} | [OWNER_SCOPE, `🧑 ${lang === 'am' ? 'ባለቤት' : 'Owner'}`], |
| `src/components/ReportView.jsx:701` | [NEVER-REVIEWED] | Reports & story | መሣሪያዎን ከሰራተኛ መገለጫዎ ጋር እንዲገናኝ ባለቤቱን ይጠይቁ። | ? 'መሣሪያዎን ከሰራተኛ መገለጫዎ ጋር እንዲገናኝ ባለቤቱን ይጠይቁ።' |
| `src/components/ReportView.jsx:705` | [NEVER-REVIEWED] | Reports & story | በመረጡት ቀናት ውስጥ መዝገብ የለም። ሌላ ጊዜ ይምረጡ ወይም አዲስ እንቅስቃሴ ይመዝግብ። | ? 'በመረጡት ቀናት ውስጥ መዝገብ የለም። ሌላ ጊዜ ይምረጡ ወይም አዲስ እንቅስቃሴ ይመዝግብ።' |
| `src/components/ReportView.jsx:708` | [NEVER-REVIEWED] | Reports & story | ዛሬውን ሽያጭ ይመዝግቡ — ሱቅዎ ሁኔታ በፈጣን ይዘርጋል። | ? 'ዛሬውን ሽያጭ ይመዝግቡ — ሱቅዎ ሁኔታ በፈጣን ይዘርጋል።' |
| `src/components/ReportView.jsx:738` | [NEVER-REVIEWED] | Reports & story | ${activePersonName} · ${lang === 'am' ? 'የእኔ ቀን' : 'MY DAY'} | ? `${activePersonName} · ${lang === 'am' ? 'የእኔ ቀን' : 'MY DAY'}` |
| `src/components/ReportView.jsx:757` | [NEVER-REVIEWED] | Reports & story | የሚጠበቅ: 💵 ${hidden ? '••••' : formatCurrency(metrics.cashExpected, lang)} · 📱 ${hidden ? '••••' : formatCurrency(metrics.transferRecorded, lang)} | ? `የሚጠበቅ: 💵 ${hidden ? '••••' : formatCurrency(metrics.cashExpected, lang)} · 📱 ${hidden ? '••••' : formatCurrency(metrics.transferRecorded, lang)}` |
| `src/components/RunningTotalPill.jsx:41` | [VERIFIED] | Other | ሽያጭ | · {count} {t(count === 1 ? 'sale' : 'sales', count === 1 ? 'ሽያጭ' : 'ሽያጮች')} |
| `src/components/RunningTotalPill.jsx:41` | [NEVER-REVIEWED] | Other | ሽያጮች | · {count} {t(count === 1 ? 'sale' : 'sales', count === 1 ? 'ሽያጭ' : 'ሽያጮች')} |
| `src/components/settings/backup/backupRestoreMessages.js:4` | [NEVER-REVIEWED] | Settings | ይህ ፋይል ትክክለኛ የምትኬ ፋይል አይደለም። | am: 'ይህ ፋይል ትክክለኛ የምትኬ ፋይል አይደለም።', |
| `src/components/settings/backup/backupRestoreMessages.js:8` | [NEVER-REVIEWED] | Settings | ይህ የምትኬ ስሪት በመተግበሪያው አይደገፍም። | am: 'ይህ የምትኬ ስሪት በመተግበሪያው አይደገፍም።', |
| `src/components/settings/backup/backupRestoreMessages.js:12` | [NEVER-REVIEWED] | Settings | ይህ ፋይል ትክክለኛ የገብያ ምትኬ ፋይል አይደለም። | am: 'ይህ ፋይል ትክክለኛ የገብያ ምትኬ ፋይል አይደለም።', |
| `src/components/settings/backup/backupRestoreMessages.js:16` | [NEVER-REVIEWED] | Settings | የምትኬ ፋይሉ ያልተሟላ ወይም የተበላሸ ነው። ምንም ነገር አልተቀየረም። | am: 'የምትኬ ፋይሉ ያልተሟላ ወይም የተበላሸ ነው። ምንም ነገር አልተቀየረም።', |
| `src/components/settings/backup/backupRestoreMessages.js:20` | [NEVER-REVIEWED] | Settings | ምትኬው ይህ የመተግበሪያ ስሪት ሊመልሰው የማይችል ውሂብ ይዟል። ምንም ነገር አልተቀየረም። | am: 'ምትኬው ይህ የመተግበሪያ ስሪት ሊመልሰው የማይችል ውሂብ ይዟል። ምንም ነገር አልተቀየረም።', |
| `src/components/settings/backup/backupRestoreMessages.js:24` | [NEVER-REVIEWED] | Settings | ምትኬው የተበላሸ መዝገብ ይዟል። ምንም ነገር አልተቀየረም። | am: 'ምትኬው የተበላሸ መዝገብ ይዟል። ምንም ነገር አልተቀየረም።', |
| `src/components/settings/backup/backupRestoreMessages.js:28` | [NEVER-REVIEWED] | Settings | ምትኬው ተደጋጋሚ የመዝገብ መለያዎችን ይዟል። ምንም ነገር አልተቀየረም። | am: 'ምትኬው ተደጋጋሚ የመዝገብ መለያዎችን ይዟል። ምንም ነገር አልተቀየረም።', |
| `src/components/settings/backup/backupRestoreMessages.js:32` | [NEVER-REVIEWED] | Settings | ምትኬው የሚጋጩ የሱቅ መለያዎችን ይዟል። ምንም ነገር አልተቀየረም። | am: 'ምትኬው የሚጋጩ የሱቅ መለያዎችን ይዟል። ምንም ነገር አልተቀየረም።', |
| `src/components/settings/backup/backupRestoreMessages.js:36` | [NEVER-REVIEWED] | Settings | ይህ ምትኬ የሌላ ሱቅ ነው። መልሶ ማስቀመጥ ታግዷል፤ ምንም ነገር አልተቀየረም። | am: 'ይህ ምትኬ የሌላ ሱቅ ነው። መልሶ ማስቀመጥ ታግዷል፤ ምንም ነገር አልተቀየረም።', |
| `src/components/settings/backup/backupRestoreMessages.js:44` | [NEVER-REVIEWED] | Settings | ምትኬውን መመለስ አልተቻለም። ምንም ነገር አልተቀየረም። | ? 'ምትኬውን መመለስ አልተቻለም። ምንም ነገር አልተቀየረም።' |
| `src/components/settings/backup/DangerZoneSection.jsx:50` | [NEVER-REVIEWED] | Settings | በዚህ ስልክ ላይ ብቻ ተመልሷል — ስላልገቡ አይመሳሰልም። በመጫን ላይ… | ? 'በዚህ ስልክ ላይ ብቻ ተመልሷል — ስላልገቡ አይመሳሰልም። በመጫን ላይ…' |
| `src/components/settings/backup/DangerZoneSection.jsx:57` | [NEVER-REVIEWED] | Settings | ✓ ተመልሶ ተመሳስሎ ተጀመረ — በመጫን ላይ… | ? '✓ ተመልሶ ተመሳስሎ ተጀመረ — በመጫን ላይ…' |
| `src/components/settings/backup/DangerZoneSection.jsx:107` | [NEVER-REVIEWED] | Settings | በዚህ ስልክ ላይ ያለውን ውሂብ ይሰርዛል፣ ፋይሎችን ያጸዳል እና ያስወጣል — መልሶ ማግኘት አይቻልም | ? 'በዚህ ስልክ ላይ ያለውን ውሂብ ይሰርዛል፣ ፋይሎችን ያጸዳል እና ያስወጣል — መልሶ ማግኘት አይቻልም' |
| `src/components/settings/backup/DangerZoneSection.jsx:120` | [NEVER-REVIEWED] | Settings | በዚህ ስልክ ላይ ያሉት ${totalEntries} መዝገቦች እና ${totalCustomers} የደንበኞች ደብተሮች ይሰረዛሉ፣ ከመስመር ውጪ ያሉ የመተግበሪያ ፋይሎች ይጸዳሉ እና ከመለያዎ ይወጣሉ። ቀድሞ ያስቀመጡት የደመና ምትኬ አይሰረዝም። መልሶ ማግኘት አይቻልም። | ? `በዚህ ስልክ ላይ ያሉት ${totalEntries} መዝገቦች እና ${totalCustomers} የደንበኞች ደብተሮች ይሰረዛሉ፣ ከመስመር ውጪ ያሉ የመተግበሪያ ፋይሎች ይጸዳሉ እና ከመለያዎ ይወጣሉ። ቀድሞ ያስቀመጡት የደመና ምትኬ አይሰረዝም። መልሶ ማግኘት አይቻልም።` |
| `src/components/settings/backup/DangerZoneSection.jsx:133` | [NEVER-REVIEWED] | Settings | ይህ የመጨረሻ ማረጋገጫ ነው። በዚህ ስልክ ላይ ያለው ውሂብ በቋሚነት ይሰርዛል። ቅጂ ከፈለጉ መጀመሪያ ምትኬ ያውርዱ። | ? 'ይህ የመጨረሻ ማረጋገጫ ነው። በዚህ ስልክ ላይ ያለው ውሂብ በቋሚነት ይሰርዛል። ቅጂ ከፈለጉ መጀመሪያ ምትኬ ያውርዱ።' |
| `src/components/settings/backup/DangerZoneSection.jsx:150` | [NEVER-REVIEWED] | Settings | ይህ ምትኬ ይዟል: ${restorePreview?.counts?.transactions \|\| 0} ሽያጭ+ወጪ, ${restorePreview?.counts?.customers \|\| 0} ደንበኞች, ${restorePreview?.counts?.suppliers \|\| 0} አቅራቢዎች | ? `ይህ ምትኬ ይዟል: ${restorePreview?.counts?.transactions \|\| 0} ሽያጭ+ወጪ, ${restorePreview?.counts?.customers \|\| 0} ደንበኞች, ${restorePreview?.counts?.suppliers \|\| 0} አቅራቢዎች` |
| `src/components/settings/backup/DangerZoneSection.jsx:154` | [NEVER-REVIEWED] | Settings | አልገቡም። የተመለሰው ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል እና ወደ መደመና አይመሳሰልም። | ? 'አልገቡም። የተመለሰው ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል እና ወደ መደመና አይመሳሰልም።' |
| `src/components/settings/backup/DangerZoneSection.jsx:157` | [NEVER-REVIEWED] | Settings | ገብተዋል። የተመለሱት ረድፎች ከጫኑ በኋላ ለማመሳሰል ይጠባበቃሉ። | ? 'ገብተዋል። የተመለሱት ረድፎች ከጫኑ በኋላ ለማመሳሰል ይጠባበቃሉ።' |
| `src/components/settings/CatalogPanel.jsx:50` | [NEVER-REVIEWED] | Settings | በተደጋጋሚ የሚሸጡትን ዕቃዎች ከነ ዋጋቸው ያስቀምጡ — ሽያጭ ሲመዘግቡ በፍጥነት ይመጣሉ። | ? 'በተደጋጋሚ የሚሸጡትን ዕቃዎች ከነ ዋጋቸው ያስቀምጡ — ሽያጭ ሲመዘግቡ በፍጥነት ይመጣሉ።' |
| `src/components/settings/DubieRulesPanel.jsx:47` | [NEVER-REVIEWED] | Settings | ${d} ${lang === 'am' ? 'ቀን' : 'days'} | {d === 0 ? (lang === 'am' ? 'ምንም' : 'None') : `${d} ${lang === 'am' ? 'ቀን' : 'days'}`} |
| `src/components/settings/DubieRulesPanel.jsx:71` | [NEVER-REVIEWED] | Settings | ራስ-ሰር ማስታወቂያ በቅንብሮች → ውሂብ ይተዳደራል። | ? 'ራስ-ሰር ማስታወቂያ በቅንብሮች → ውሂብ ይተዳደራል።' |
| `src/components/settings/grouped/AboutPanel.jsx:83` | [NEVER-REVIEWED] | Settings | መተግበሪያው ሲታገድ ለማስተካከል እና ለማሻሻል ይረዳል። ምንም የግል መረጃ አይላክም። | ? 'መተግበሪያው ሲታገድ ለማስተካከል እና ለማሻሻል ይረዳል። ምንም የግል መረጃ አይላክም።' |
| `src/components/settings/grouped/HelpSupportPanel.jsx:22` | [NEVER-REVIEWED] | Settings | ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ → ቴሌግራም፣ ዋትስአፕ ወይም SMS ይምረጡ | ? 'ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ → ቴሌግራም፣ ዋትስአፕ ወይም SMS ይምረጡ' |
| `src/components/settings/grouped/HelpSupportPanel.jsx:30` | [NEVER-REVIEWED] | Settings | ሽያጭ ሲመዘገብ → "+ Add discount" ይጫኑ → መጠኑን ያስገቡ (ከሽያጭ ድምር በላይ መሆን አይችልም) | ? 'ሽያጭ ሲመዘገብ → "+ Add discount" ይጫኑ → መጠኑን ያስገቡ (ከሽያጭ ድምር በላይ መሆን አይችልም)' |
| `src/components/settings/grouped/HelpSupportPanel.jsx:38` | [NEVER-REVIEWED] | Settings | ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል። ምንም ወደ ውጭ አይላክም። | ? 'ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል። ምንም ወደ ውጭ አይላክም።' |
| `src/components/settings/groupedLabels.js:59` | [DRAFT-REVIEWED-PENDING] | Settings — grouped draft | እንደገና ለመግባት የስልክ ቁጥርዎ ያስፈልጋል። | am: 'እንደገና ለመግባት የስልክ ቁጥርዎ ያስፈልጋል።', |
| `src/components/settings/groupedLabels.js:70` | [DRAFT-REVIEWED-PENDING] | Settings — grouped draft | ${n} ${n === 1 ? 'መዝገብ' : 'መዝገቦች'} አልተመሳሰሉም። | am: (n) => `${n} ${n === 1 ? 'መዝገብ' : 'መዝገቦች'} አልተመሳሰሉም።`, |
| `src/components/settings/groupedLabels.js:74` | [DRAFT-REVIEWED-PENDING] | Settings — grouped draft | በዚህ ስልክ ላይ ይቀራሉ፤ እርስ ጊዜ በመስመር ላይ ሲሆን ይላካሉ። | am: 'በዚህ ስልክ ላይ ይቀራሉ፤ እርስ ጊዜ በመስመር ላይ ሲሆን ይላካሉ።', |
| `src/components/settings/MyAccountPanel.jsx:197` | [NEVER-REVIEWED] | Settings | ${totalEntries} መዝገብ · ምትኬ እና ውጤት | ? `${totalEntries} መዝገብ · ምትኬ እና ውጤት` |
| `src/components/settings/NotificationPreferences.jsx:138` | [NEVER-REVIEWED] | Settings | በዚህ ጊዜ ውስጥ push ማስጠንቂያ አይልክም | ? 'በዚህ ጊዜ ውስጥ push ማስጠንቂያ አይልክም' |
| `src/components/settings/NotificationPreferences.jsx:326` | [NEVER-REVIEWED] | Settings | ያለ መለያም ደብተርዎን በዚህ ስልክ መጠቀም ይችላሉ። | ? 'ያለ መለያም ደብተርዎን በዚህ ስልክ መጠቀም ይችላሉ።' |
| `src/components/settings/PasswordSettings.jsx:11` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ቢያንስ 6 ቁምፊ መሆን አለበት | tooShort: 'የይለፍ ቃል ቢያንስ 6 ቁምፊ መሆን አለበት', |
| `src/components/settings/PasswordSettings.jsx:12` | [NEVER-REVIEWED] | Auth & onboarding | መግባት ያስፈልጋል። እባክዎ ይግቡ። | signInRequired: 'መግባት ያስፈልጋል። እባክዎ ይግቡ።', |
| `src/components/settings/PasswordSettings.jsx:13` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል በተሳካ ሁኔታ ተቀምጧል | saved: 'የይለፍ ቃል በተሳካ ሁኔታ ተቀምጧል', |
| `src/components/settings/PasswordSettings.jsx:14` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ማስቀመጥ አልተሳካም | saveFailed: 'የይለፍ ቃል ማስቀመጥ አልተሳካም', |
| `src/components/settings/PasswordSettings.jsx:15` | [NEVER-REVIEWED] | Auth & onboarding | ከእንግዲህ OTP ይጠቀማሉ። የይለፍ ቃል ያስወግዱ? | confirmRemove: 'ከእንግዲህ OTP ይጠቀማሉ። የይለፍ ቃል ያስወግዱ?', |
| `src/components/settings/PasswordSettings.jsx:16` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል በተሳካ ሁኔታ ተወግዷል | removed: 'የይለፍ ቃል በተሳካ ሁኔታ ተወግዷል', |
| `src/components/settings/PasswordSettings.jsx:17` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ማስወገድ አልተሳካም | removeFailed: 'የይለፍ ቃል ማስወገድ አልተሳካም', |
| `src/components/settings/PasswordSettings.jsx:18` | [NEVER-REVIEWED] | Auth & onboarding | በይለፍ ቃል መግቢያ | heading: 'በይለፍ ቃል መግቢያ', |
| `src/components/settings/PasswordSettings.jsx:19` | [NEVER-REVIEWED] | Auth & onboarding | በፍጥነት ለመግባት የይለፍ ቃል ያዘጋጁ፣ ወይም የOTP ኮዶችን ይጠቀሙ። | blurb: 'በፍጥነት ለመግባት የይለፍ ቃል ያዘጋጁ፣ ወይም የOTP ኮዶችን ይጠቀሙ።', |
| `src/components/settings/PasswordSettings.jsx:20` | [NEVER-REVIEWED] | Auth & onboarding | በይለፍ ቃል ለመግባት መጀመሪያ ይግቡ። | signedOutTitle: 'በይለፍ ቃል ለመግባት መጀመሪያ ይግቡ።', |
| `src/components/settings/PasswordSettings.jsx:21` | [NEVER-REVIEWED] | Auth & onboarding | ያለ መለያም ደብተርዎ በዚህ ስልክ ላይ ያለ ኢንተርኔት ይሰራል። | signedOutNote: 'ያለ መለያም ደብተርዎ በዚህ ስልክ ላይ ያለ ኢንተርኔት ይሰራል።', |
| `src/components/settings/PasswordSettings.jsx:22` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል አስወግድ | remove: 'የይለፍ ቃል አስወግድ', |
| `src/components/settings/PasswordSettings.jsx:23` | [NEVER-REVIEWED] | Auth & onboarding | አዲስ የይለፍ ቃል | newPassword: 'አዲስ የይለፍ ቃል', |
| `src/components/settings/PasswordSettings.jsx:24` | [NEVER-REVIEWED] | Auth & onboarding | 6-32 ቁምፊዎች | placeholder: '6-32 ቁምፊዎች', |
| `src/components/settings/PasswordSettings.jsx:25` | [NEVER-REVIEWED] | Auth & onboarding | አሳይ | show: 'አሳይ', |
| `src/components/settings/PasswordSettings.jsx:26` | [NEVER-REVIEWED] | Auth & onboarding | ደብቅ | hide: 'ደብቅ', |
| `src/components/settings/PasswordSettings.jsx:27` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ያዘጋጁ | set: 'የይለፍ ቃል ያዘጋጁ', |
| `src/components/settings/PasswordSettings.jsx:28` | [NEVER-REVIEWED] | Auth & onboarding | በማስቀመጥ ላይ… | saving: 'በማስቀመጥ ላይ…', |
| `src/components/settings/PaymentChannelsSection.jsx:76` | [NEVER-REVIEWED] | Settings | ${configuredCount} ${lang === 'am' ? 'ተዋቅሯል' : 'configured'} | {`${configuredCount} ${lang === 'am' ? 'ተዋቅሯል' : 'configured'}`} |
| `src/components/settings/PaymentChannelsSection.jsx:81` | [NEVER-REVIEWED] | Settings | መንገድ ይምረጡ — በሽያጭ መመዝገብ ጊዜ ይታያል። | ? 'መንገድ ይምረጡ — በሽያጭ መመዝገብ ጊዜ ይታያል።' |
| `src/components/settings/PaymentChannelsSection.jsx:164` | [NEVER-REVIEWED] | Settings | መረጃው በዚህ ስልክ ላይ ብቻ ይቀመጣል። Gebya ገንዘቡን አያይም — እርስዎ በቀጥታ ይቀበላሉ። | ? 'መረጃው በዚህ ስልክ ላይ ብቻ ይቀመጣል። Gebya ገንዘቡን አያይም — እርስዎ በቀጥታ ይቀበላሉ።' |
| `src/components/settings/PaymentChannelsSection.jsx:311` | [NEVER-REVIEWED] | Settings | የመለያ ቁጥር | ? (channel.kind === 'bank' ? 'የመለያ ቁጥር' : 'CBE ባንክ መለያ (አማራጭ)') |
| `src/components/settings/PaymentChannelsSection.jsx:311` | [NEVER-REVIEWED] | Settings | CBE ባንክ መለያ (አማራጭ) | ? (channel.kind === 'bank' ? 'የመለያ ቁጥር' : 'CBE ባንክ መለያ (አማራጭ)') |
| `src/components/settings/ReminderSettings.jsx:106` | [NEVER-REVIEWED] | Settings | በየሳምንቱ ማስታወቂያ ይላካል | ? (frequency === 'weekly' ? 'በየሳምንቱ ማስታወቂያ ይላካል' : 'በየቀኑ ማስታወቂያ ይላካል') |
| `src/components/settings/ReminderSettings.jsx:106` | [NEVER-REVIEWED] | Settings | በየቀኑ ማስታወቂያ ይላካል | ? (frequency === 'weekly' ? 'በየሳምንቱ ማስታወቂያ ይላካል' : 'በየቀኑ ማስታወቂያ ይላካል') |
| `src/components/settings/ReminderSettings.jsx:165` | [NEVER-REVIEWED] | Settings | ከዘገዬ ቀን በ1-7 ቀን ውስጥ ይላካል | ? 'ከዘገዬ ቀን በ1-7 ቀን ውስጥ ይላካል' |
| `src/components/settings/ReminderSettings.jsx:174` | [NEVER-REVIEWED] | Settings | ራስ-ሰር ማስታወቂያ ተዘግቷል። ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ። | ? 'ራስ-ሰር ማስታወቂያ ተዘግቷል። ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ።' |
| `src/components/settings/SettingsGroupedPage.jsx:31` | [NEVER-REVIEWED] | Settings | ባዶ | badgeEmpty: 'ባዶ', |
| `src/components/settings/SettingsGroupedPage.jsx:32` | [NEVER-REVIEWED] | Settings | ${n} እቃዎች ተቀምጠዋል | itemsSaved: (n) => `${n} እቃዎች ተቀምጠዋል`, |
| `src/components/settings/SettingsGroupedPage.jsx:33` | [NEVER-REVIEWED] | Settings | ለመጀመር ይጨምሩ | addToGetStarted: 'ለመጀመር ይጨምሩ', |
| `src/components/settings/SettingsGroupedPage.jsx:34` | [NEVER-REVIEWED] | Settings | ባዶ | recurringEmpty: 'ባዶ', |
| `src/components/settings/SettingsGroupedPage.jsx:35` | [NEVER-REVIEWED] | Settings | ${n} ወርሃዊ ወጪ | monthlyBills: (n) => `${n} ወርሃዊ ወጪ`, |
| `src/components/settings/SettingsGroupedPage.jsx:36` | [NEVER-REVIEWED] | Settings | ኪራይ፣ ኢንተርኔት፣ ወዘተ | recurringEmptySub: 'ኪራይ፣ ኢንተርኔት፣ ወዘተ', |
| `src/components/settings/SettingsGroupedPage.jsx:37` | [NEVER-REVIEWED] | Settings | አንድ መንገድ ያዋቅሩ | setupChannel: 'አንድ መንገድ ያዋቅሩ', |
| `src/components/settings/SettingsGroupedPage.jsx:38` | [NEVER-REVIEWED] | Settings | ስም የለም | noName: 'ስም የለም', |
| `src/components/settings/SettingsGroupedPage.jsx:39` | [NEVER-REVIEWED] | Settings | ተዋቅሯል | statusSet: 'ተዋቅሯል', |
| `src/components/settings/SettingsGroupedPage.jsx:40` | [NEVER-REVIEWED] | Settings | ይጨምሩ | statusPartial: 'ይጨምሩ', |
| `src/components/settings/SettingsGroupedPage.jsx:41` | [NEVER-REVIEWED] | Settings | የዘገዬ ጊዜ | overdueThreshold: 'የዘገዬ ጊዜ', |
| `src/components/settings/SettingsGroupedPage.jsx:42` | [NEVER-REVIEWED] | Settings | የማስጠንቂያ ምርጫ | alertsSubtitle: 'የማስጠንቂያ ምርጫ', |
| `src/components/settings/SettingsGroupedPage.jsx:43` | [NEVER-REVIEWED] | Settings | ራስ-ሰር ማስታወቂያ | remindersSubtitle: 'ራስ-ሰር ማስታወቂያ', |
| `src/components/settings/SettingsGroupedPage.jsx:44` | [NEVER-REVIEWED] | Settings | ${n} መዝገብ · ምትኬ እና ውጤት | backupSubtitle: (n) => `${n} መዝገብ · ምትኬ እና ውጤት`, |
| `src/components/settings/SettingsGroupedPage.jsx:45` | [NEVER-REVIEWED] | Settings | ጨለማ/ብርሃን ሁነታ፣ መጠኖችን ደብቅ | appearanceSubtitle: 'ጨለማ/ብርሃን ሁነታ፣ መጠኖችን ደብቅ', |
| `src/components/settings/SettingsGroupedPage.jsx:46` | [NEVER-REVIEWED] | Settings | አማ | languageShort: 'አማ', |
| `src/components/settings/SettingsGroupedPage.jsx:47` | [NEVER-REVIEWED] | Settings | ቋንቋ | languageLabel: 'ቋንቋ', |
| `src/components/settings/SettingsGroupedPage.jsx:50` | [NEVER-REVIEWED] | Settings | አማር‌ኛ በመረጡት | amharicSelected: 'አማር\u{200c}ኛ በመረጡት', |
| `src/components/settings/SettingsGroupedPage.jsx:51` | [NEVER-REVIEWED] | Settings | Switch to አማር‌ኛ | amharicSwitch: 'Switch to አማር\u{200c}ኛ', |
| `src/components/settings/SettingsGroupedPage.jsx:52` | [NEVER-REVIEWED] | Settings | ጥያቄዎችን ያግኙ፡ ችግር ያመልክቱ | helpSubtitle: 'ጥያቄዎችን ያግኙ፡ ችግር ያመልክቱ', |
| `src/components/settings/ShopProfilePanel.jsx:56` | [NEVER-REVIEWED] | Settings | ይህ የዚህ ስልክ ዋና ባለቤት መለያ ነው። እዚህ የሚደረጉ ለውጦች መላውን ሱቅ ማስታወሻ ይነካሉ። | ? 'ይህ የዚህ ስልክ ዋና ባለቤት መለያ ነው። እዚህ የሚደረጉ ለውጦች መላውን ሱቅ ማስታወሻ ይነካሉ።' |
| `src/components/settings/tabs/DataTab.jsx:60` | [NEVER-REVIEWED] | Settings | ${totalEntries} መዝገብ · ምትኬ እና ውጤት | ? `${totalEntries} መዝገብ · ምትኬ እና ውጤት` |
| `src/components/settings/tabs/DataTab.jsx:92` | [NEVER-REVIEWED] | Settings | መተግበሪያው ሲታገድ ለማስተካከል እና ለማሻሻል ይረዳል። ምንም የግል መረጃ አይላክም። | ? 'መተግበሪያው ሲታገድ ለማስተካከል እና ለማሻሻል ይረዳል። ምንም የግል መረጃ አይላክም።' |
| `src/components/settings/tabs/DataTab.jsx:151` | [NEVER-REVIEWED] | Settings | ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ → ቴሌግራም፣ ዋትስአፕ ወይም SMS ይምረጡ | ? 'ደንበኛውን ይምረጡ → "አስታውስ" ይጫኑ → ቴሌግራም፣ ዋትስአፕ ወይም SMS ይምረጡ' |
| `src/components/settings/tabs/DataTab.jsx:159` | [NEVER-REVIEWED] | Settings | ሽያጭ ሲመዘገብ → "+ Add discount" ይጫኑ → መጠኑን ያስገቡ (ከሽያጭ ድምር በላይ መሆን አይችልም) | ? 'ሽያጭ ሲመዘገብ → "+ Add discount" ይጫኑ → መጠኑን ያስገቡ (ከሽያጭ ድምር በላይ መሆን አይችልም)' |
| `src/components/settings/tabs/DataTab.jsx:167` | [NEVER-REVIEWED] | Settings | ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል። ምንም ወደ ውጭ አይላክም። | ? 'ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል። ምንም ወደ ውጭ አይላክም።' |
| `src/components/settings/tabs/MoneyTab.jsx:27` | [NEVER-REVIEWED] | Settings | ${chOnConfigured} ${lang === 'am' ? 'መንገድ ዝግጁ' : 'configured'} | ? `${chOnConfigured} ${lang === 'am' ? 'መንገድ ዝግጁ' : 'configured'}` |
| `src/components/settings/tabs/ShopTab.jsx:59` | [NEVER-REVIEWED] | Settings | ${shopProfile?.name \|\| (lang === 'am' ? 'ስም የለም' : 'No name')}${shopProfile?.phone ? | subtitle={`${shopProfile?.name \|\| (lang === 'am' ? 'ስም የለም' : 'No name')}${shopProfile?.phone ? ` · ${shopProfile.phone}` : ''}`} |
| `src/components/SettingsPage.jsx:22` | [NEVER-REVIEWED] | Settings | ሱቅ | { id: 'shop', labelEn: 'Shop', labelAm: 'ሱቅ' }, |
| `src/components/SettingsPage.jsx:23` | [NEVER-REVIEWED] | Settings | ገንዘብ | { id: 'money', labelEn: 'Money', labelAm: 'ገንዘብ' }, |
| `src/components/SettingsPage.jsx:24` | [NEVER-REVIEWED] | Settings | ውሂብ | { id: 'data', labelEn: 'Data', labelAm: 'ውሂብ' }, |
| `src/components/SettingsPage.jsx:129` | [NEVER-REVIEWED] | Settings | የልማት ሁነታ እንደገና ያንብት? ይህ ለመጠበቅ ይፈልጋል | ? 'የልማት ሁነታ እንደገና ያንብት? ይህ ለመጠበቅ ይፈልጋል' |
| `src/components/SettingsPage.jsx:161` | [NEVER-REVIEWED] | Settings | 🛠 የልማት ሁነታ ተከፍቷል (ለዚህ ክፍለ ጊዜ ብቻ) | ? '🛠 የልማት ሁነታ ተከፍቷል (ለዚህ ክፍለ ጊዜ ብቻ)' |
| `src/components/shell/AuthRequiredPrompt.jsx:10` | [NEVER-REVIEWED] | Auth & onboarding | እባክዎ ይግቡ | title: 'እባክዎ ይግቡ', |
| `src/components/shell/AuthRequiredPrompt.jsx:11` | [NEVER-REVIEWED] | Auth & onboarding | የክላውድ ማመሳሰልን ለመመለስ የስልክ ቁጥርዎን ያስገቡ | subtitle: 'የክላውድ ማመሳሰልን ለመመለስ የስልክ ቁጥርዎን ያስገቡ', |
| `src/components/shell/AuthRequiredPrompt.jsx:12` | [NEVER-REVIEWED] | Auth & onboarding | የስልክ ቁጥር | phoneLabel: 'የስልክ ቁጥር', |
| `src/components/shell/AuthRequiredPrompt.jsx:13` | [NEVER-REVIEWED] | Auth & onboarding | ቀጥል | continue: 'ቀጥል', |
| `src/components/shell/AuthRequiredPrompt.jsx:14` | [NEVER-REVIEWED] | Auth & onboarding | የተላከውን ኮድ ያስገቡ | otpLabel: 'የተላከውን ኮድ ያስገቡ', |
| `src/components/shell/AuthRequiredPrompt.jsx:15` | [NEVER-REVIEWED] | Auth & onboarding | ያረጋግጡ | verify: 'ያረጋግጡ', |
| `src/components/shell/AuthRequiredPrompt.jsx:16` | [NEVER-REVIEWED] | Auth & onboarding | ኮዱን እንደገና ይላኩ | resend: 'ኮዱን እንደገና ይላኩ', |
| `src/components/shell/AuthRequiredPrompt.jsx:17` | [VERIFIED] | Auth & onboarding | ተመለስ | back: 'ተመለስ', |
| `src/components/shell/AuthRequiredPrompt.jsx:18` | [VERIFIED] | Auth & onboarding | ዝጋ | skip: 'ዝጋ', |
| `src/components/shell/AuthRequiredPrompt.jsx:19` | [NEVER-REVIEWED] | Auth & onboarding | ትክክለኛ የስልክ ቁጥር ያስገቡ | invalidPhone: 'ትክክለኛ የስልክ ቁጥር ያስገቡ', |
| `src/components/shell/AuthRequiredPrompt.jsx:20` | [NEVER-REVIEWED] | Auth & onboarding | ኮዱ ተልኳል! | otpSent: 'ኮዱ ተልኳል!', |
| `src/components/shell/AuthRequiredPrompt.jsx:21` | [NEVER-REVIEWED] | Auth & onboarding | በተሳካ ሁኔታ ገብተዋል | success: 'በተሳካ ሁኔታ ገብተዋል', |
| `src/components/shell/AuthRequiredPrompt.jsx:22` | [NEVER-REVIEWED] | Auth & onboarding | የተሳሳተ ነገር ተፈጥሯል | error: 'የተሳሳተ ነገር ተፈጥሯል', |
| `src/components/shell/AuthRequiredPrompt.jsx:23` | [NEVER-REVIEWED] | Auth & onboarding | የኮዱ ጊዜ አልፏል። እባክዎ አዲስ ኮድ ይጠይቁ። | codeExpired: 'የኮዱ ጊዜ አልፏል። እባክዎ አዲስ ኮድ ይጠይቁ።', |
| `src/components/shell/AuthRequiredPrompt.jsx:24` | [NEVER-REVIEWED] | Auth & onboarding | ኮዱ ትክክል አይደለም። እባክዎ እንደገና ይሞክሩ። | codeInvalid: 'ኮዱ ትክክል አይደለም። እባክዎ እንደገና ይሞክሩ።', |
| `src/components/shell/AuthRequiredPrompt.jsx:25` | [NEVER-REVIEWED] | Auth & onboarding | በጣም ብዙ ሙከራዎች ተደርገዋል። እባክዎ አዲስ ኮድ ይጠይቁ። | tooManyAttempts: 'በጣም ብዙ ሙከራዎች ተደርገዋል። እባክዎ አዲስ ኮድ ይጠይቁ።', |
| `src/components/shell/AuthRequiredPrompt.jsx:26` | [NEVER-REVIEWED] | Auth & onboarding | በSMS ተልኳል | sendingViaSMS: 'በSMS ተልኳል', |
| `src/components/shell/AuthRequiredPrompt.jsx:27` | [NEVER-REVIEWED] | Auth & onboarding | በTelegram ተልኳል | sendingViaTelegram: 'በTelegram ተልኳል', |
| `src/components/shell/AuthRequiredPrompt.jsx:28` | [NEVER-REVIEWED] | Auth & onboarding | በሱቁ ውስጥ ሰራተኛ አይደሉም? | notOnTeam: 'በሱቁ ውስጥ ሰራተኛ አይደሉም?', |
| `src/components/shell/AuthRequiredPrompt.jsx:29` | [NEVER-REVIEWED] | Auth & onboarding | ሱቅ ይቀላቀሉ | joinShop: 'ሱቅ ይቀላቀሉ', |
| `src/components/shell/AuthRequiredPrompt.jsx:30` | [NEVER-REVIEWED] | Auth & onboarding | በመላክ ላይ… | resending: 'በመላክ ላይ…', |
| `src/components/shell/AuthRequiredPrompt.jsx:31` | [NEVER-REVIEWED] | Auth & onboarding | በማረጋገጥ ላይ… | verifying: 'በማረጋገጥ ላይ…', |
| `src/components/shell/AuthRequiredPrompt.jsx:32` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል | passwordLabel: 'የይለፍ ቃል', |
| `src/components/shell/AuthRequiredPrompt.jsx:33` | [NEVER-REVIEWED] | Auth & onboarding | በይለፍ ቃል ይግቡ | passwordLogin: 'በይለፍ ቃል ይግቡ', |
| `src/components/shell/AuthRequiredPrompt.jsx:34` | [NEVER-REVIEWED] | Auth & onboarding | በOTP ኮድ ይግቡ | otpLogin: 'በOTP ኮድ ይግቡ', |
| `src/components/shell/AuthRequiredPrompt.jsx:35` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ትክክል አይደለም ወይም በጣም አጭር ነው | passwordInvalid: 'የይለፍ ቃል ትክክል አይደለም ወይም በጣም አጭር ነው', |
| `src/components/shell/AuthRequiredPrompt.jsx:36` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ቢያንስ 6 ቁምፊ መሆን አለበት | passwordTooShort: 'የይለፍ ቃል ቢያንስ 6 ቁምፊ መሆን አለበት', |
| `src/components/shell/AuthRequiredPrompt.jsx:37` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ትክክል አይደለም | wrongPassword: 'የይለፍ ቃል ትክክል አይደለም', |
| `src/components/shell/AuthRequiredPrompt.jsx:38` | [NEVER-REVIEWED] | Auth & onboarding | የይለፍ ቃል ያዘጋጁ | passwordSetup: 'የይለፍ ቃል ያዘጋጁ', |
| `src/components/shell/AuthRequiredPrompt.jsx:39` | [NEVER-REVIEWED] | Auth & onboarding | ዝለል — በOTP ይቀጥሉ | skipPasswordSetup: 'ዝለል — በOTP ይቀጥሉ', |
| `src/components/shell/AuthRequiredPrompt.jsx:40` | [NEVER-REVIEWED] | Auth & onboarding | በተሳካ ሁኔታ ገብተዋል! በፍጥነት ለመግባት የይለፍ ቃል ያዘጋጁ? | passwordSetupPrompt: 'በተሳካ ሁኔታ ገብተዋል! በፍጥነት ለመግባት የይለፍ ቃል ያዘጋጁ?', |
| `src/components/staff/StaffActivityFeed.jsx:118` | [NEVER-REVIEWED] | Staff | · ${fmt(totalAmount)} ${t('birr', 'ብር')} | {totalAmount > 0 && ` · ${fmt(totalAmount)} ${t('birr', 'ብር')}`} |
| `src/components/staff/StaffActivityFeed.jsx:163` | [NEVER-REVIEWED] | Staff | የሰራተኞች እንቅስቃሴ እዚህ ይታያል | 'የሰራተኞች እንቅስቃሴ እዚህ ይታያል')} |
| `src/components/staff/StaffJoinCode.jsx:18` | [NEVER-REVIEWED] | Staff | ${t('Failed to reset join code', 'ኮድ አልተሻከረም')}: ${result.error} | fireToast(`${t('Failed to reset join code', 'ኮድ አልተሻከረም')}: ${result.error}`, 4500); |
| `src/components/staff/StaffJoinCode.jsx:23` | [NEVER-REVIEWED] | Staff | ${t('Failed to reset join code', 'ኮድ አልተሻከረም')}: ${err?.message \|\| ''} | fireToast(`${t('Failed to reset join code', 'ኮድ አልተሻከረም')}: ${err?.message \|\| ''}`, 4500); |
| `src/components/staff/StaffJoinCode.jsx:88` | [NEVER-REVIEWED] | Staff | ሰራተኞች ኮዱን አስገብተው ይቀላቀላሉ። ሚናቸውን ከዚህ በታች መቀየር ይችላሉ። | 'ሰራተኞች ኮዱን አስገብተው ይቀላቀላሉ። ሚናቸውን ከዚህ በታች መቀየር ይችላሉ።')} |
| `src/components/staff/StaffJoinCode.jsx:104` | [NEVER-REVIEWED] | Staff | ${t('Failed to generate join code', 'ኮድ አልተፈጠረም')}: ${result.error} | fireToast(`${t('Failed to generate join code', 'ኮድ አልተፈጠረም')}: ${result.error}`, 4500); |
| `src/components/staff/StaffJoinCode.jsx:109` | [NEVER-REVIEWED] | Staff | ${t('Failed to generate join code', 'ኮድ አልተፈጠረም')}: ${err?.message \|\| ''} | fireToast(`${t('Failed to generate join code', 'ኮድ አልተፈጠረም')}: ${err?.message \|\| ''}`, 4500); |
| `src/components/staff/StaffTodayTeam.jsx:137` | [NEVER-REVIEWED] | Staff | · ${fmt(lastS.actual_total \|\| 0)} ${t('birr', 'ብር')} | {isFinalized ? ` · ${fmt(lastS.actual_total \|\| 0)} ${t('birr', 'ብር')}` : ''} |
| `src/components/SupplierDetail.jsx:310` | [NEVER-REVIEWED] | Suppliers | ከዚህ አቅራቢ ግዢዎችን ይመዝግቡ። | ? 'ከዚህ አቅራቢ ግዢዎችን ይመዝግቡ።' |
| `src/components/SupplierDetail.jsx:349` | [NEVER-REVIEWED] | Suppliers | መዝገብ | {sameDayCount} {lang === 'am' ? 'መዝገብ' : (sameDayCount === 1 ? 'entry' : 'entries')} |
| `src/components/SupplierForm.jsx:151` | [NEVER-REVIEWED] | Suppliers | ፎቶ ተጨምሯል · ~${photoKb} KB · በዚህ ስልክ ብቻ | ? `ፎቶ ተጨምሯል · ~${photoKb} KB · በዚህ ስልክ ብቻ` |
| `src/components/SupplierForm.jsx:262` | [NEVER-REVIEWED] | Suppliers | ስልክ 9 ወይም 7 ይጀምር — 9 አኃዝ መሆን አለበት | ? 'ስልክ 9 ወይም 7 ይጀምር — 9 አኃዝ መሆን አለበት' |
| `src/components/SupportPanel.jsx:116` | [NEVER-REVIEWED] | Other | ወደ ዝርዝር ተመለስ | <ChevronLeft size={14} /> {T('ወደ ዝርዝር ተመለስ', 'Back to list')} |
| `src/components/SupportPanel.jsx:140` | [NEVER-REVIEWED] | Other | ምንም መልእክት የለም | {T('ምንም መልእክት የለም', 'No messages yet')} |
| `src/components/SupportPanel.jsx:156` | [NEVER-REVIEWED] | Other | እርስዎ | {fromAdmin ? 'Gebya Support' : T('እርስዎ', 'You')} |
| `src/components/SupportPanel.jsx:171` | [NEVER-REVIEWED] | Other | መልስዎን ይጻፉ... | placeholder={T('መልስዎን ይጻፉ...', 'Type your reply...')} |
| `src/components/SupportPanel.jsx:192` | [NEVER-REVIEWED] | Other | እንደተፈታ ምልክት አድርግ | {T('እንደተፈታ ምልክት አድርግ', 'Mark resolved')} |
| `src/components/SupportPanel.jsx:201` | [VERIFIED] | Other | ዝጋ | {T('ዝጋ', 'Close')} |
| `src/components/SupportPanel.jsx:216` | [NEVER-REVIEWED] | Other | የዚህ ሱቅ ትኬቶች | ? (T('የዚህ ሱቅ ትኬቶች', "This shop's tickets")) |
| `src/components/SupportPanel.jsx:217` | [NEVER-REVIEWED] | Other | የድጋፍ ትኬቶች | : (T('የድጋፍ ትኬቶች', 'Support tickets'))} |
| `src/components/SupportPanel.jsx:225` | [NEVER-REVIEWED] | Other | አዲስ ትኬት | <Plus size={14} /> {T('አዲስ ትኬት', 'New ticket')} |
| `src/components/SupportPanel.jsx:235` | [NEVER-REVIEWED] | Other | ርዕስ | placeholder={T('ርዕስ', 'Subject')} |
| `src/components/SupportPanel.jsx:243` | [NEVER-REVIEWED] | Other | ችግሩን ይግለጹ... | placeholder={T('ችግሩን ይግለጹ...', 'Describe the issue...')} |
| `src/components/SupportPanel.jsx:254` | [NEVER-REVIEWED] | Other | ዝቅተኛ | <option value="low">{T('ዝቅተኛ', 'Low')}</option> |
| `src/components/SupportPanel.jsx:255` | [NEVER-REVIEWED] | Other | መደበኛ | <option value="normal">{T('መደበኛ', 'Normal')}</option> |
| `src/components/SupportPanel.jsx:256` | [NEVER-REVIEWED] | Other | ከፍተኛ | <option value="high">{T('ከፍተኛ', 'High')}</option> |
| `src/components/SupportPanel.jsx:257` | [NEVER-REVIEWED] | Other | አስቸኳይ | <option value="urgent">{T('አስቸኳይ', 'Urgent')}</option> |
| `src/components/SupportPanel.jsx:265` | [NEVER-REVIEWED] | Other | በመላክ ላይ... | {saving ? T('በመላክ ላይ...', 'Sending...') : T('አስገባ', 'Submit')} |
| `src/components/SupportPanel.jsx:265` | [NEVER-REVIEWED] | Other | አስገባ | {saving ? T('በመላክ ላይ...', 'Sending...') : T('አስገባ', 'Submit')} |
| `src/components/SupportPanel.jsx:273` | [NEVER-REVIEWED] | Other | በመጫን ላይ... | {T('በመጫን ላይ...', 'Loading...')} |
| `src/components/SupportPanel.jsx:277` | [NEVER-REVIEWED] | Other | ምንም ትኬት የለም | {T('ምንም ትኬት የለም', 'No tickets yet')} |
| `src/components/SyncDiagnosticSheet.jsx:46` | [NEVER-REVIEWED] | Other | ሁኔታ | { k: am ? 'ሁኔታ' : 'Status', v: syncStatusLabel(status, lang) }, |
| `src/components/SyncDiagnosticSheet.jsx:47` | [NEVER-REVIEWED] | Other | የኤንጂን ኔትወርክ | { k: am ? 'የኤንጂን ኔትወርክ' : 'Engine online', v: online ? (am ? 'አዎ' : 'yes') : (am ? 'አልሆነም' : 'no') }, |
| `src/components/SyncDiagnosticSheet.jsx:47` | [NEVER-REVIEWED] | Other | አዎ | { k: am ? 'የኤንጂን ኔትወርክ' : 'Engine online', v: online ? (am ? 'አዎ' : 'yes') : (am ? 'አልሆነም' : 'no') }, |
| `src/components/SyncDiagnosticSheet.jsx:47` | [NEVER-REVIEWED] | Other | አልሆነም | { k: am ? 'የኤንጂን ኔትወርክ' : 'Engine online', v: online ? (am ? 'አዎ' : 'yes') : (am ? 'አልሆነም' : 'no') }, |
| `src/components/SyncDiagnosticSheet.jsx:48` | [NEVER-REVIEWED] | Other | የመተግበሪያ ኔትወርክ | { k: am ? 'የመተግበሪያ ኔትወርክ' : 'App online', v: pwaOnline ? (am ? 'አዎ' : 'yes') : (am ? 'አልሆነም' : 'no') }, |
| `src/components/SyncDiagnosticSheet.jsx:48` | [NEVER-REVIEWED] | Other | አዎ | { k: am ? 'የመተግበሪያ ኔትወርክ' : 'App online', v: pwaOnline ? (am ? 'አዎ' : 'yes') : (am ? 'አልሆነም' : 'no') }, |
| `src/components/SyncDiagnosticSheet.jsx:48` | [NEVER-REVIEWED] | Other | አልሆነም | { k: am ? 'የመተግበሪያ ኔትወርክ' : 'App online', v: pwaOnline ? (am ? 'አዎ' : 'yes') : (am ? 'አልሆነም' : 'no') }, |
| `src/components/SyncDiagnosticSheet.jsx:49` | [NEVER-REVIEWED] | Other | የማጠቃለያ ምልክት | { k: am ? 'የማጠቃለያ ምልክት' : 'Auth token', v: hasToken == null ? '…' : hasToken ? (am ? 'አለ' : 'present') : (am ? 'የለም' : 'missing') }, |
| `src/components/SyncDiagnosticSheet.jsx:49` | [NEVER-REVIEWED] | Other | አለ | { k: am ? 'የማጠቃለያ ምልክት' : 'Auth token', v: hasToken == null ? '…' : hasToken ? (am ? 'አለ' : 'present') : (am ? 'የለም' : 'missing') }, |
| `src/components/SyncDiagnosticSheet.jsx:49` | [NEVER-REVIEWED] | Other | የለም | { k: am ? 'የማጠቃለያ ምልክት' : 'Auth token', v: hasToken == null ? '…' : hasToken ? (am ? 'አለ' : 'present') : (am ? 'የለም' : 'missing') }, |
| `src/components/SyncDiagnosticSheet.jsx:50` | [NEVER-REVIEWED] | Other | ለማመሳሰል ያሉ ሪከርዶች | { k: am ? 'ለማመሳሰል ያሉ ሪከርዶች' : 'Pending records', v: String(pendingCount) }, |
| `src/components/SyncDiagnosticSheet.jsx:51` | [NEVER-REVIEWED] | Other | የመጨረሻ ማመሳሰል | { k: am ? 'የመጨረሻ ማመሳሰል' : 'Last sync', v: timeAgo(lastSyncAt) }, |
| `src/components/SyncDiagnosticSheet.jsx:52` | [NEVER-REVIEWED] | Other | የመጨረሻ ማመሳሰል ቆይታ | { k: am ? 'የመጨረሻ ማመሳሰል ቆይታ' : 'Last sync duration', v: lastSyncDurationMs == null ? (am ? 'የለም' : 'none') : `${lastSyncDurationMs} ms` }, |
| `src/components/SyncDiagnosticSheet.jsx:52` | [NEVER-REVIEWED] | Other | የለም | { k: am ? 'የመጨረሻ ማመሳሰል ቆይታ' : 'Last sync duration', v: lastSyncDurationMs == null ? (am ? 'የለም' : 'none') : `${lastSyncDurationMs} ms` }, |
| `src/components/SyncDiagnosticSheet.jsx:53` | [NEVER-REVIEWED] | Other | የድግግሞሽ ሙከራዎች | { k: am ? 'የድግግሞሽ ሙከራዎች' : 'Retry attempts', v: String(retryAttempt ?? 0) }, |
| `src/components/SyncDiagnosticSheet.jsx:54` | [NEVER-REVIEWED] | Other | ቀጣይ ድግግሞሽ | { k: am ? 'ቀጣይ ድግግሞሽ' : 'Next retry', v: nextRetryAt && nextRetryAt > Date.now() ? `${Math.max(1, Math.ceil((nextRetryAt - Date.now()) / 1000))}s` : (am ? 'የለም' : 'none') }, |
| `src/components/SyncDiagnosticSheet.jsx:54` | [NEVER-REVIEWED] | Other | የለም | { k: am ? 'ቀጣይ ድግግሞሽ' : 'Next retry', v: nextRetryAt && nextRetryAt > Date.now() ? `${Math.max(1, Math.ceil((nextRetryAt - Date.now()) / 1000))}s` : (am ? 'የለም' : 'none') }, |
| `src/components/SyncDiagnosticSheet.jsx:55` | [NEVER-REVIEWED] | Other | የንግድ መለያ | { k: am ? 'የንግድ መለያ' : 'Business ID', v: businessId ? String(businessId) : (am ? 'የለም' : 'none') }, |
| `src/components/SyncDiagnosticSheet.jsx:55` | [NEVER-REVIEWED] | Other | የለም | { k: am ? 'የንግድ መለያ' : 'Business ID', v: businessId ? String(businessId) : (am ? 'የለም' : 'none') }, |
| `src/components/SyncDiagnosticSheet.jsx:64` | [NEVER-REVIEWED] | Other | የማመሳሰል ሁኔታ | aria-label={am ? 'የማመሳሰል ሁኔታ' : 'Sync status'} |
| `src/components/SyncDiagnosticSheet.jsx:73` | [NEVER-REVIEWED] | Other | የማመሳሰል ሁኔታ | {am ? 'የማመሳሰል ሁኔታ' : 'Sync status'} |
| `src/components/SyncDiagnosticSheet.jsx:82` | [NEVER-REVIEWED] | Other | ማመሳሰል ራስ-በራሱ ነው። ሰብሳቢዎት ውሂብ ይመለሳል፣ እርስዎ ምንም መጫን የለበትም። ካልሆነ፣ ስህተቱ ከታች ነው። | ? 'ማመሳሰል ራስ-በራሱ ነው። ሰብሳቢዎት ውሂብ ይመለሳል፣ እርስዎ ምንም መጫን የለበትም። ካልሆነ፣ ስህተቱ ከታች ነው።' |
| `src/components/SyncDiagnosticSheet.jsx:112` | [VERIFIED] | Other | እንደገና ሞክር | <RefreshCw size={16} /> {retrying ? '…' : (am ? 'እንደገና ሞክር' : 'Retry now')} |
| `src/components/SyncDiagnosticSheet.jsx:121` | [NEVER-REVIEWED] | Other | ለመግቢያ | {am ? 'ለመግቢያ' : 'Sign in'} |
| `src/components/SyncStatusIndicator.jsx:118` | [NEVER-REVIEWED] | Other | ${diffMins} ${lang === 'am' ? 'ደቂቃ' : 'min'} ${lang === 'am' ? 'በፊት' : 'ago'} | if (diffMins < 60) return `${diffMins} ${lang === 'am' ? 'ደቂቃ' : 'min'} ${lang === 'am' ? 'በፊት' : 'ago'}`; |
| `src/components/SyncStatusIndicator.jsx:121` | [NEVER-REVIEWED] | Other | ${hours} ${lang === 'am' ? 'ሰዓት' : 'hr'} ${lang === 'am' ? 'በፊት' : 'ago'} | if (hours < 24) return `${hours} ${lang === 'am' ? 'ሰዓት' : 'hr'} ${lang === 'am' ? 'በፊት' : 'ago'}`; |
| `src/components/SyncStatusIndicator.jsx:124` | [NEVER-REVIEWED] | Other | ${days} ${lang === 'am' ? 'ቀን' : 'day'} ${lang === 'am' ? 'በፊት' : 'ago'} | return `${days} ${lang === 'am' ? 'ቀን' : 'day'} ${lang === 'am' ? 'በፊት' : 'ago'}`; |
| `src/components/SyncStatusIndicator.jsx:151` | [NEVER-REVIEWED] | Other | (${syncState.pendingCount}) ${lang === 'am' ? 'የተመለከተው' : 'Pending'} | text: `(${syncState.pendingCount}) ${lang === 'am' ? 'የተመለከተው' : 'Pending'}`, |
| `src/components/TimelineView.jsx:40` | [NEVER-REVIEWED] | Other | ${lang === 'am' ? '½ ከፊል' : '½ Partial'}${row.payment_provider ? | if (method === 'partial') return `${lang === 'am' ? '½ ከፊል' : '½ Partial'}${row.payment_provider ? ` · ${row.payment_provider}` : ''}`; |
| `src/components/TodayBusiness.jsx:11` | [NEVER-REVIEWED] | Other | · የዛሬ ሽያጭ | todaySalesSuffix: ' · የዛሬ ሽያጭ', |
| `src/components/TodayBusiness.jsx:12` | [NEVER-REVIEWED] | Other | ዛሬ ጠቅላላ ሽያጭ${staffCount > 0 ? | totalSales: (staffCount) => `ዛሬ ጠቅላላ ሽያጭ${staffCount > 0 ? ` (${staffCount + 1} ሰው)` : ''}`, |
| `src/components/TodayBusiness.jsx:13` | [NEVER-REVIEWED] | Other | 💵 ጥሬ ገንዘብ | cash: '💵 ጥሬ ገንዘብ', |
| `src/components/TodayBusiness.jsx:14` | [NEVER-REVIEWED] | Other | 📱 ዲጂታል | digital: '📱 ዲጂታል', |
| `src/components/TodayBusiness.jsx:15` | [NEVER-REVIEWED] | Other | 📤 ወጪ | expenses: '📤 ወጪ', |
| `src/components/TodayBusiness.jsx:16` | [NEVER-REVIEWED] | Other | 💰 የዕዳ መሰብሰብ | collections: '💰 የዕዳ መሰብሰብ', |
| `src/components/TodayBusiness.jsx:17` | [NEVER-REVIEWED] | Other | ከፊል ክፍያዎች | partialPayments: 'ከፊል ክፍያዎች', |
| `src/components/TodayBusiness.jsx:18` | [NEVER-REVIEWED] | Other | 💵 በጥሬ የተቀበለ | receivedCash: '💵 በጥሬ የተቀበለ', |
| `src/components/TodayBusiness.jsx:19` | [NEVER-REVIEWED] | Other | 📱 በባንክ/ዋሌት የተቀበለ | receivedBankWallet: '📱 በባንክ/ዋሌት የተቀበለ', |
| `src/components/TodayBusiness.jsx:20` | [NEVER-REVIEWED] | Other | ↩ ገና ያልተከፈለ (ዱቤ) | stillOwed: '↩ ገና ያልተከፈለ (ዱቤ)', |
| `src/components/TodayBusiness.jsx:21` | [NEVER-REVIEWED] | Other | 💵 ሊኖርህ የሚገባ ገንዘብ | cashYouShouldHave: '💵 ሊኖርህ የሚገባ ገንዘብ', |
| `src/components/TodayBusiness.jsx:22` | [NEVER-REVIEWED] | Other | ↓ በእጅህ ያለ ገንዘብ | cashInHandRow: '↓ በእጅህ ያለ ገንዘብ', |
| `src/components/TodayBusiness.jsx:23` | [NEVER-REVIEWED] | Other | 📊 ልዩነት | difference: '📊 ልዩነት', |
| `src/components/TodayBusiness.jsx:24` | [NEVER-REVIEWED] | Other | የቆጠርኩት ጥሬ ገንዘብ | cashICounted: 'የቆጠርኩት ጥሬ ገንዘብ', |
| `src/components/TodayBusiness.jsx:25` | [NEVER-REVIEWED] | Other | በእጅህ ያለ ገንዘብ | cashInHandLabel: 'በእጅህ ያለ ገንዘብ', |
| `src/components/TodayBusiness.jsx:26` | [NEVER-REVIEWED] | Other | አረጋግጥ | check: 'አረጋግጥ', |
| `src/components/TodayBusiness.jsx:27` | [VERIFIED] | Other | ዝጋ | close: 'ዝጋ', |
| `src/components/TransactionDetailSheet.jsx:49` | [VERIFIED] | Other | ክፍያ | ? (currentLang === 'am' ? 'ክፍያ' : 'PAYMENT') |
| `src/components/TransactionDetailSheet.jsx:50` | [VERIFIED] | Other | ዱቤ | : (currentLang === 'am' ? 'ዱቤ' : 'CREDIT'); |
| `src/components/TransactionDetailSheet.jsx:87` | [NEVER-REVIEWED] | Other | የግብይት ዝርዝር | {currentLang === 'am' ? 'የግብይት ዝርዝር' : 'Transaction Detail'} |
| `src/components/TransactionDetailSheet.jsx:154` | [NEVER-REVIEWED] | Other | ማስታወሻ / ዝርዝር | {currentLang === 'am' ? 'ማስታወሻ / ዝርዝር' : 'Description / Note'} |
| `src/components/TransactionDetailSheet.jsx:166` | [NEVER-REVIEWED] | Other | የመጨረሻ ቀን | label={currentLang === 'am' ? 'የመጨረሻ ቀን' : 'Due Date'} |
| `src/components/TransactionDetailSheet.jsx:176` | [NEVER-REVIEWED] | Other | የመፈetrize ዘይቤ | label={currentLang === 'am' ? 'የመፈetrize ዘይቤ' : 'Settlement Mode'} |
| `src/components/TransactionDetailSheet.jsx:179` | [NEVER-REVIEWED] | Other | ከሽያጭ | ? (currentLang === 'am' ? 'ከሽያጭ' : 'from sale') |
| `src/components/TransactionDetailSheet.jsx:181` | [NEVER-REVIEWED] | Other | ኋላ ይከፍላል | ? (currentLang === 'am' ? 'ኋላ ይከፍላል' : 'pay-later') |
| `src/components/TransactionDetailSheet.jsx:192` | [VERIFIED] | Other | ብዛት | label={currentLang === 'am' ? 'ብዛት' : 'Quantity'} |
| `src/components/TransactionDetailSheet.jsx:193` | [NEVER-REVIEWED] | Other | ${tx.quantity} ${currentLang === 'am' ? 'ዕቃ' : 'pcs'} | value={`${tx.quantity} ${currentLang === 'am' ? 'ዕቃ' : 'pcs'}`} |
| `src/components/TransactionDetailSheet.jsx:202` | [NEVER-REVIEWED] | Other | የተመዘገበው | label={currentLang === 'am' ? 'የተመዘገበው' : 'Recorded by'} |
| `src/components/TransactionDetailSheet.jsx:218` | [VERIFIED] | Other | ከዚህ ግቤት በኋላ ያለ ቀሪ ሂሳብ | {currentLang === 'am' ? 'ከዚህ ግቤት በኋላ ያለ ቀሪ ሂሳብ' : 'Balance After'} |
| `src/components/TransactionDetailSheet.jsx:247` | [NEVER-REVIEWED] | Other | ዕቃዎች | {items.length} {currentLang === 'am' ? 'ዕቃዎች' : 'items'} |
| `src/components/TransactionDetailSheet.jsx:290` | [NEVER-REVIEWED] | Other | የዕቃ ፎቶ | {currentLang === 'am' ? 'የዕቃ ፎቶ' : 'Photo proof'} |
| `src/components/TransactionDetailSheet.jsx:293` | [NEVER-REVIEWED] | Other | ፎቶ | {photoList.length} {currentLang === 'am' ? 'ፎቶ' : 'photo(s)'} |
| `src/components/TransactionDetailSheet.jsx:379` | [NEVER-REVIEWED] | Other | አስተካክል | {currentLang === 'am' ? 'አስተካክል' : 'Edit Transaction'} |
| `src/components/TransactionDetailSheet.jsx:396` | [VERIFIED] | Other | ሰርዝ | {currentLang === 'am' ? 'ሰርዝ' : 'Delete'} |
| `src/components/TransactionDetailSheet.jsx:423` | [NEVER-REVIEWED] | Other | ይህን ግብይት ሰርዝ? | {currentLang === 'am' ? 'ይህን ግብይት ሰርዝ?' : 'Delete this transaction?'} |
| `src/components/TransactionDetailSheet.jsx:428` | [NEVER-REVIEWED] | Other | ይህ ደንበኛ ${fmt(customerBalance)} ብር ዕዳ አለበት። ይህን ማስወገድ ቀሪ ሂሳባቸውን ይቀንሳል። | ? `ይህ ደንበኛ ${fmt(customerBalance)} ብር ዕዳ አለበት። ይህን ማስወገድ ቀሪ ሂሳባቸውን ይቀንሳል።` |
| `src/components/TransactionDetailSheet.jsx:429` | [NEVER-REVIEWED] | Other | ይህ ተግባር ሊቀለብት አይችልም። የደንበኛው ቀሪ ተጽዕኖ ያደርጋል። | : 'ይህ ተግባር ሊቀለብት አይችልም። የደንበኛው ቀሪ ተጽዕኖ ያደርጋል።') |
| `src/components/TransactionDetailSheet.jsx:449` | [NEVER-REVIEWED] | Other | አጥፋ | {currentLang === 'am' ? 'አጥፋ' : 'Delete Forever'} |
| `src/components/TransactionDetailSheet.jsx:463` | [NEVER-REVIEWED] | Other | አይስረዝም | {currentLang === 'am' ? 'አይስረዝም' : 'No, Keep It'} |
| `src/components/TransactionForm.jsx:50` | [VERIFIED] | Transactions — form | ተመለስ | back: 'ተመለስ', |
| `src/components/TransactionForm.jsx:51` | [NEVER-REVIEWED] | Transactions — form | በ${name} እየተመዘገበ | recordingAs: (name) => `በ${name} እየተመዘገበ`, |
| `src/components/TransactionForm.jsx:52` | [VERIFIED] | Transactions — form | ሰርዝ | cancel: 'ሰርዝ', |
| `src/components/TransactionForm.jsx:53` | [VERIFIED] | Transactions — form | መጠን | amount: 'መጠን', |
| `src/components/TransactionForm.jsx:54` | [VERIFIED] | Transactions — form | ማስታወሻ (አማራጭ) | noteOptional: 'ማስታወሻ (አማራጭ)', |
| `src/components/TransactionForm.jsx:55` | [VERIFIED] | Transactions — form | ፎቶ አክል | addPhotoAria: 'ፎቶ አክል', |
| `src/components/TransactionForm.jsx:56` | [VERIFIED] | Transactions — form | ዝርዝሩን ይመዝቡ... | addDetails: 'ዝርዝሩን ይመዝቡ...', |
| `src/components/TransactionForm.jsx:57` | [NEVER-REVIEWED] | Transactions — form | ፎቶ | proofPhotos: 'ፎቶ', |
| `src/components/TransactionForm.jsx:58` | [VERIFIED] | Transactions — form | ደንበኛ | customerLabel: 'ደንበኛ', |
| `src/components/TransactionForm.jsx:59` | [NEVER-REVIEWED] | Transactions — form | ስም ይተይቡ... | customerPlaceholder: 'ስም ይተይቡ...', |
| `src/components/TransactionForm.jsx:60` | [NEVER-REVIEWED] | Transactions — form | እንደ አዲስ ደንበኛ አክል | addAsNewCustomer: 'እንደ አዲስ ደንበኛ አክል', |
| `src/components/TransactionForm.jsx:61` | [NEVER-REVIEWED] | Transactions — form | ደንበኛ አልተገኘም | noCustomerFound: 'ደንበኛ አልተገኘም', |
| `src/components/TransactionForm.jsx:62` | [VERIFIED] | Transactions — form | አክል | add: 'አክል', |
| `src/components/TransactionForm.jsx:63` | [VERIFIED] | Transactions — form | ዱቤ | balanceShort: 'ዱቤ', |
| `src/components/TransactionForm.jsx:64` | [VERIFIED] | Transactions — form | መቼ ይከፍላል? | whenDue: 'መቼ ይከፍላል?', |
| `src/components/TransactionForm.jsx:65` | [NEVER-REVIEWED] | Transactions — form | አማራጭ | optional: 'አማራጭ', |
| `src/components/TransactionForm.jsx:66` | [NEVER-REVIEWED] | Transactions — form | ምረጥ | pick: 'ምረጥ', |
| `src/components/TransactionForm.jsx:67` | [VERIFIED] | Transactions — form | የተቀበሉት መጠን | amountReceived: 'የተቀበሉት መጠን', |
| `src/components/TransactionForm.jsx:68` | [VERIFIED] | Transactions — form | ብር | birr: 'ብር', |
| `src/components/TransactionForm.jsx:69` | [NEVER-REVIEWED] | Transactions — form | ቀሪ ዱቤ | creditOwed: 'ቀሪ ዱቤ', |
| `src/components/TransactionForm.jsx:70` | [NEVER-REVIEWED] | Transactions — form | የተቀበሉት ሙሉ ነው — "ሙሉ" ይምረጡ | fullReceivedWarning: 'የተቀበሉት ሙሉ ነው — "ሙሉ" ይምረጡ', |
| `src/components/TransactionForm.jsx:71` | [VERIFIED] | Transactions — form | ብር | currency: 'ብር', |
| `src/components/TransactionForm.jsx:72` | [VERIFIED] | Transactions — form | በ | via: 'በ', |
| `src/components/TransactionForm.jsx:73` | [NEVER-REVIEWED] | Transactions — form | የቀሪው መክፈያ ቀን | remainingDueDate: 'የቀሪው መክፈያ ቀን', |
| `src/components/TransactionForm.jsx:74` | [NEVER-REVIEWED] | Transactions — form | ከላይ ደንበኛ ይምረጡ ወይም ያክሉ | selectOrAddCustomer: 'ከላይ ደንበኛ ይምረጡ ወይም ያክሉ', |
| `src/components/TransactionForm.jsx:75` | [VERIFIED] | Transactions — form | ተቀምጧል | saved: 'ተቀምጧል', |
| `src/components/TransactionForm.jsx:76` | [NEVER-REVIEWED] | Transactions — form | በዚህ ስልክ ተቀምጧል · በኋላ ይመሳሰላል | savedOnPhone: 'በዚህ ስልክ ተቀምጧል · በኋላ ይመሳሰላል', |
| `src/components/TransactionForm.jsx:77` | [NEVER-REVIEWED] | Transactions — form | ዱቤ አስቀምጥ · ${amount} ${currency} | saveCreditAmount: (amount, currency) => `ዱቤ አስቀምጥ · ${amount} ${currency}`, |
| `src/components/TransactionForm.jsx:78` | [NEVER-REVIEWED] | Transactions — form | አስቀምጥ · ${amount} ${currency} | saveAmount: (amount, currency) => `አስቀምጥ · ${amount} ${currency}`, |
| `src/components/TransactionForm.jsx:79` | [NEVER-REVIEWED] | Transactions — form | ለፎቶ ሽያጭ መጠን ያክሉ | addAmountForPhotoSale: 'ለፎቶ ሽያጭ መጠን ያክሉ', |
| `src/components/TransactionForm.jsx:80` | [NEVER-REVIEWED] | Transactions — form | አስቀምጥ | saveGeneric: 'አስቀምጥ', |
| `src/components/TransactionForm.jsx:81` | [NEVER-REVIEWED] | Transactions — form | አጽዳ | clear: 'አጽዳ', |
| `src/components/TransactionForm.jsx:82` | [VERIFIED] | Transactions — form | አቅጣጫ | direction: 'አቅጣጫ', |
| `src/components/TransactionForm.jsx:83` | [VERIFIED] | Transactions — form | ያበደርኩት | owesMe: 'ያበደርኩት', |
| `src/components/TransactionForm.jsx:84` | [VERIFIED] | Transactions — form | የተበደርኩት | iOwe: 'የተበደርኩት', |
| `src/components/TransactionForm.jsx:85` | [VERIFIED] | Transactions — form | ፈጣን ሙላ | quickFill: 'ፈጣን ሙላ', |
| `src/components/TransactionForm.jsx:86` | [NEVER-REVIEWED] | Transactions — form | በቅንብሮች ውስጥ ሌሎች ተደጋጋሚ ወጪዎችን ማከል ይችላሉ | recurringHint: 'በቅንብሮች ውስጥ ሌሎች ተደጋጋሚ ወጪዎችን ማከል ይችላሉ', |
| `src/components/TransactionForm.jsx:87` | [VERIFIED] | Transactions — form | ፈጣን ሙላ | quickFillExamples: 'ፈጣን ሙላ', |
| `src/components/TransactionForm.jsx:88` | [NEVER-REVIEWED] | Transactions — form | ኪራይ | rent: 'ኪራይ', |
| `src/components/TransactionForm.jsx:89` | [NEVER-REVIEWED] | Transactions — form | እቁብ | equb: 'እቁብ', |
| `src/components/TransactionForm.jsx:90` | [VERIFIED] | Transactions — form | መጠን | amountUpper: 'መጠን', |
| `src/components/TransactionForm.jsx:91` | [NEVER-REVIEWED] | Transactions — form | የክፍያ ዘዴ | paymentMethod: 'የክፍያ ዘዴ', |
| `src/components/TransactionForm.jsx:92` | [NEVER-REVIEWED] | Transactions — form | አዲስ ደንበኛ ይመልከቱ | addNewCustomer: 'አዲስ ደንበኛ ይመልከቱ', |
| `src/components/TransactionForm.jsx:93` | [VERIFIED] | Transactions — form | ስልክ (አማራጭ) | phoneOptional: 'ስልክ (አማራጭ)', |
| `src/components/TransactionForm.jsx:94` | [VERIFIED] | Transactions — form | የመክፍያ ቀን ይምረጡ | chooseDueDate: 'የመክፍያ ቀን ይምረጡ', |
| `src/components/TransactionForm.jsx:95` | [NEVER-REVIEWED] | Transactions — form | ↑ ስም ይተይቡ | blockerName: '↑ ስም ይተይቡ', |
| `src/components/TransactionForm.jsx:96` | [NEVER-REVIEWED] | Transactions — form | ↑ የመክፈያ ቀን ይምረጡ | blockerDue: '↑ የመክፈያ ቀን ይምረጡ', |
| `src/components/TransactionForm.jsx:97` | [NEVER-REVIEWED] | Transactions — form | ↑ ስልክ ስህተት | blockerPhone: '↑ ስልክ ስህተት', |
| `src/components/TransactionForm.jsx:98` | [VERIFIED] | Transactions — form | ተደጋጋሚ ወጪ አክል | addRecurringTitle: 'ተደጋጋሚ ወጪ አክል', |
| `src/components/TransactionForm.jsx:99` | [VERIFIED] | Transactions — form | ይህን ወጪ ለሚቀጥሉ ጊዜያት አስቀምጥ | addRecurringBlurb: 'ይህን ወጪ ለሚቀጥሉ ጊዜያት አስቀምጥ', |
| `src/components/TransactionForm.jsx:100` | [VERIFIED] | Transactions — form | ምን ላይ ወጪ? | spentOn: 'ምን ላይ ወጪ?', |
| `src/components/TransactionForm.jsx:101` | [VERIFIED] | Transactions — form | ጠቅላላ ስንት? | howMuchTotal: 'ጠቅላላ ስንት?', |
| `src/components/TransactionForm.jsx:102` | [VERIFIED] | Transactions — form | ድግግሞሽ | frequency: 'ድግግሞሽ', |
| `src/components/TransactionForm.jsx:103` | [VERIFIED] | Transactions — form | ዕለታዊ | daily: 'ዕለታዊ', |
| `src/components/TransactionForm.jsx:104` | [VERIFIED] | Transactions — form | ሳምንታዊ | weekly: 'ሳምንታዊ', |
| `src/components/TransactionForm.jsx:105` | [VERIFIED] | Transactions — form | ወርሃዊ | monthly: 'ወርሃዊ', |
| `src/components/TransactionForm.jsx:106` | [VERIFIED] | Transactions — form | አስቀምጥ እና ተጠቀም | addAndUse: 'አስቀምጥ እና ተጠቀም', |
| `src/components/TransactionRow.jsx:71` | [NEVER-REVIEWED] | Other | ${settlement.settledCount} ተከፍሏል | ? `${settlement.settledCount} ተከፍሏል` |
| `src/constants/settings.js:2` | [VERIFIED] | Other | ዕለታዊ | export const FREQ_LABELS_AM = { daily: 'ዕለታዊ', weekly: 'ሳምንታዊ', monthly: 'ወርሃዊ' }; |
| `src/constants/settings.js:2` | [VERIFIED] | Other | ሳምንታዊ | export const FREQ_LABELS_AM = { daily: 'ዕለታዊ', weekly: 'ሳምንታዊ', monthly: 'ወርሃዊ' }; |
| `src/constants/settings.js:2` | [VERIFIED] | Other | ወርሃዊ | export const FREQ_LABELS_AM = { daily: 'ዕለታዊ', weekly: 'ሳምንታዊ', monthly: 'ወርሃዊ' }; |
| `src/hooks/useShopOps.js:71` | [NEVER-REVIEWED] | Other | የመቀላቀል ኮድ ለማመንጨት መለያ መግባት ያስፈልጋል። እባክዎ እንደገና ይግቡ። | ? 'የመቀላቀል ኮድ ለማመንጨት መለያ መግባት ያስፈልጋል። እባክዎ እንደገና ይግቡ።' |
| `src/hooks/useStaffOps.js:11` | [NEVER-REVIEWED] | Staff | መለያ ያስፈልጋል። እባክዎ ይግቡ ከዚያ ይሞክሩ። | const AUTH_ERROR_MSG_AM = 'መለያ ያስፈልጋል። እባክዎ ይግቡ ከዚያ ይሞክሩ።'; |
| `src/hooks/useTimeOfDay.js:25` | [NEVER-REVIEWED] | Other | እንደምን አመሸህ | greetingAm = 'እንደምን አመሸህ'; |
| `src/hooks/useTimeOfDay.js:29` | [NEVER-REVIEWED] | Other | እንደምን አደርክ | greetingAm = 'እንደምን አደርክ'; |
| `src/hooks/useTimeOfDay.js:33` | [NEVER-REVIEWED] | Other | እንደምን ዋልክ | greetingAm = 'እንደምን ዋልክ'; |
| `src/hooks/useTimeOfDay.js:37` | [NEVER-REVIEWED] | Other | እንደምን አመሸህ | greetingAm = 'እንደምን አመሸህ'; |
| `src/hooks/useTimeOfDay.js:41` | [NEVER-REVIEWED] | Other | እንደምን አመሸህ | greetingAm = 'እንደምን አመሸህ'; |
| `src/labels/onboarding.js:8` | [DRAFT-REVIEWED-PENDING] | Onboarding — labels | ስምዎን ያስገቡ | *  - namePlaceholder: the AM side is the INLINE literal ('ስምዎን ያስገቡ'); the |
| `src/labels/onboarding.js:11` | [VERIFIED] | Onboarding — labels | ለምሳሌ ትግስት | *    ('ለምሳሌ ትግስት') was dead in this slot; the now-unused dict key is |
| `src/labels/onboarding.js:44` | [DRAFT-REVIEWED-PENDING] | Onboarding — labels | በዚህ ስልክ ብቻ ተቀምጧል — ኢንተርኔት ሲገኝ ማገናኘት ይችላሉ | am: 'በዚህ ስልክ ብቻ ተቀምጧል — ኢንተርኔት ሲገኝ ማገናኘት ይችላሉ', |
| `src/labels/onboarding.js:57` | [DRAFT-REVIEWED-PENDING] | Onboarding — labels | ይህ ስልክ ቁጥር ቀድሞ ተመዝግቧል | am: 'ይህ ስልክ ቁጥር ቀድሞ ተመዝግቧል', |
| `src/labels/onboarding.js:61` | [DRAFT-REVIEWED-PENDING] | Onboarding — labels | ይህ ቁጥር በሌላ ማስታወሻ ጥቅም ላይ ስለሚውል ይህ አልተፈጠረም። ያለ ቁጥር ይቀጥሉ፣ ወይም ሌላ ቁጥር ያስገቡ። | am: 'ይህ ቁጥር በሌላ ማስታወሻ ጥቅም ላይ ስለሚውል ይህ አልተፈጠረም። ያለ ቁጥር ይቀጥሉ፣ ወይም ሌላ ቁጥር ያስገቡ።', |
| `src/labels/settings.js:28` | [DRAFT-REVIEWED-PENDING] | Settings — labels | ${done} ከ ${total} ተዋቅሯል | am: ({ done, total }) => `${done} ከ ${total} ተዋቅሯል`, |
| `src/labels/shared.js:4` | [VERIFIED] | Shared labels | ብር | * Extracted because TransactionForm uses 'ብር'/'birr' in 6 places and other |
| `src/labels/shared.js:10` | [VERIFIED] | Shared labels | ብር | * Canonical human-facing wording: 'birr' (EN) and 'ብር' (AM). Use |
| `src/labels/transactions.js:7` | [VERIFIED] | Transactions — labels | ብር | * the 'ብር'/'birr' inconsistency note (shared.currency.sign). |
| `src/stores/staffStore.js:41` | [NEVER-REVIEWED] | Staff | ቡድን ማስተዳደር ይችላል | can_manage_team: 'ቡድን ማስተዳደር ይችላል', |
| `src/stores/staffStore.js:42` | [NEVER-REVIEWED] | Staff | ሽያጭ መመዝገብ ይችላል | can_add_records: 'ሽያጭ መመዝገብ ይችላል', |
| `src/stores/staffStore.js:43` | [NEVER-REVIEWED] | Staff | መዝገቦችን መሰረዝ ይችላል | can_delete_records: 'መዝገቦችን መሰረዝ ይችላል', |
| `src/stores/staffStore.js:44` | [NEVER-REVIEWED] | Staff | ቅንብሮችን ማርትዕ ይችላል | can_edit_settings: 'ቅንብሮችን ማርትዕ ይችላል', |
| `src/stores/staffStore.js:45` | [NEVER-REVIEWED] | Staff | ሪፖርቶችን ማየት ይችላል | can_view_reports: 'ሪፖርቶችን ማየት ይችላል', |
| `src/stores/staffStore.js:263` | [NEVER-REVIEWED] | Staff | ✓ ሚና ወደ ${ROLE_BADGE[newRole]?.label \|\| newRole} ተቀይሯል | `✓ ሚና ወደ ${ROLE_BADGE[newRole]?.label \|\| newRole} ተቀይሯል`), |
| `src/utils/currency.js:7` | [VERIFIED] | Utils & stores | ብር | * English uses `birr`, Amharic uses `ብር`. Keep the amount and unit separated |
| `src/utils/currency.js:8` | [NEVER-REVIEWED] | Utils & stores | 1,200.00 ብር | * by one space (`1,200.00 birr` / `1,200.00 ብር`). `ETB` remains acceptable in |
| `src/utils/customerMetrics.js:469` | [NEVER-REVIEWED] | Utils & stores | በጣም ጥሩ | if (totalOwed === 0) return { grade: 'A', label: 'Excellent', labelAm: 'በጣም ጥሩ', color: '#16a34a' }; |
| `src/utils/customerMetrics.js:483` | [NEVER-REVIEWED] | Utils & stores | በጣም ጥሩ | if (score >= 85) return { grade: 'A', label: 'Excellent', labelAm: 'በጣም ጥሩ', color: '#16a34a' }; |
| `src/utils/customerMetrics.js:484` | [VERIFIED] | Utils & stores | ጥሩ | if (score >= 65) return { grade: 'B', label: 'Good', labelAm: 'ጥሩ', color: '#2563eb' }; |
| `src/utils/customerMetrics.js:485` | [NEVER-REVIEWED] | Utils & stores | መካከለኛ | if (score >= 40) return { grade: 'C', label: 'Fair', labelAm: 'መካከለኛ', color: '#d97706' }; |
| `src/utils/customerMetrics.js:486` | [NEVER-REVIEWED] | Utils & stores | እንከስ | return { grade: 'D', label: 'Poor', labelAm: 'እንከስ', color: '#dc2626' }; |
| `src/utils/customerMetrics.js:507` | [NEVER-REVIEWED] | Utils & stores | የክፍያ ሪፖርት | <title>${isAm ? 'የክፍያ ሪፖርት' : 'Credit Report'} - ${shop.name \|\| ''}</title> |
| `src/utils/customerMetrics.js:540` | [NEVER-REVIEWED] | Utils & stores | የተዘረዘረበት ቀን | <div class="report-date">${isAm ? 'የተዘረዘረበት ቀን' : 'Generated'}: ${ts}</div> |
| `src/utils/customerMetrics.js:546` | [NEVER-REVIEWED] | Utils & stores | የክፍያ ሪፖርት | <div class="title">${isAm ? 'የክፍያ ሪፖርት' : 'Credit Report'}</div> |
| `src/utils/customerMetrics.js:549` | [NEVER-REVIEWED] | Utils & stores | ጠቅላላ የተገዛ | <div class="label">${isAm ? 'ጠቅላላ የተገዛ' : 'Total Owed'}</div> |
| `src/utils/customerMetrics.js:553` | [NEVER-REVIEWED] | Utils & stores | የሚታገዝ | <div class="label">${isAm ? 'የሚታገዝ' : 'Collected'}</div> |
| `src/utils/customerMetrics.js:557` | [NEVER-REVIEWED] | Utils & stores | የጊዜ ተeming | <div class="label">${isAm ? 'የጊዜ ተeming' : 'On-Time Rate'}</div> |
| `src/utils/customerMetrics.js:561` | [NEVER-REVIEWED] | Utils & stores | የዘገወ ክፍያ | <div class="label">${isAm ? 'የዘገወ ክፍያ' : 'Overdue'}</div> |
| `src/utils/customerMetrics.js:566` | [NEVER-REVIEWED] | Utils & stores | የደንበኛ መረጃ | <div class="section-title">${isAm ? 'የደንበኛ መረጃ' : 'Customer Details'} (${customers.length})</div> |
| `src/utils/customerMetrics.js:569` | [VERIFIED] | Utils & stores | ስም | <th>${isAm ? 'ስም' : 'Name'}</th> |
| `src/utils/customerMetrics.js:570` | [NEVER-REVIEWED] | Utils & stores | የተገዛ | <th class="text-right">${isAm ? 'የተገዛ' : 'Outstanding'}</th> |
| `src/utils/customerMetrics.js:571` | [NEVER-REVIEWED] | Utils & stores | ጊዜ ተeming | <th class="text-right">${isAm ? 'ጊዜ ተeming' : 'On-Time'}</th> |
| `src/utils/customerMetrics.js:572` | [NEVER-REVIEWED] | Utils & stores | የዘገወ ቀን | <th class="text-right">${isAm ? 'የዘገወ ቀን' : 'Overdue Days'}</th> |
| `src/utils/customerMetrics.js:582` | [NEVER-REVIEWED] | Utils & stores | ምንም የክፍያ መረጃ የለም | </table>` : `<p style="text-align:center;color:#9ca3af;margin-top:24px;">${isAm ? 'ምንም የክፍያ መረጃ የለም' : 'No credit data'}</p>`} |
| `src/utils/customerMetrics.js:584` | [NEVER-REVIEWED] | Utils & stores | የንግድ ታሪክ | <div>Gebya - ${isAm ? 'የንግድ ታሪክ' : 'Business Notebook'}</div> |
| `src/utils/customerTelegram.js:101` | [NEVER-REVIEWED] | Utils & stores | via Gebya ገበያ | 'via Gebya ገበያ', |
| `src/utils/durationFormat.js:22` | [NEVER-REVIEWED] | Utils & stores | 1 ቀን | if (lang === 'am') return n === 1 ? '1 ቀን' : `${n} ቀናት`; |
| `src/utils/durationFormat.js:22` | [NEVER-REVIEWED] | Utils & stores | ${n} ቀናት | if (lang === 'am') return n === 1 ? '1 ቀን' : `${n} ቀናት`; |
| `src/utils/durationFormat.js:29` | [NEVER-REVIEWED] | Utils & stores | ከ1 ቀን በፊት | if (lang === 'am') return n === 1 ? 'ከ1 ቀን በፊት' : `ከ${n} ቀን በፊት`; |
| `src/utils/durationFormat.js:29` | [NEVER-REVIEWED] | Utils & stores | ከ${n} ቀን በፊት | if (lang === 'am') return n === 1 ? 'ከ1 ቀን በፊት' : `ከ${n} ቀን በፊት`; |
| `src/utils/durationFormat.js:36` | [NEVER-REVIEWED] | Utils & stores | ${n} ቀን ያለፈው | if (lang === 'am') return `${n} ቀን ያለፈው`; |
| `src/utils/ethiopianCalendar.js:25` | [NEVER-REVIEWED] | Utils & stores | መስከረም | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/utils/ethiopianCalendar.js:25` | [NEVER-REVIEWED] | Utils & stores | ጥቅምት | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/utils/ethiopianCalendar.js:25` | [NEVER-REVIEWED] | Utils & stores | ኅዳር | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/utils/ethiopianCalendar.js:25` | [NEVER-REVIEWED] | Utils & stores | ታህሳስ | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/utils/ethiopianCalendar.js:25` | [NEVER-REVIEWED] | Utils & stores | ጥር | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/utils/ethiopianCalendar.js:25` | [NEVER-REVIEWED] | Utils & stores | የካቲት | 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታህሳስ', 'ጥር', 'የካቲት', |
| `src/utils/ethiopianCalendar.js:26` | [NEVER-REVIEWED] | Utils & stores | መጋቢት | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ' |
| `src/utils/ethiopianCalendar.js:26` | [NEVER-REVIEWED] | Utils & stores | ሚያዝያ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ' |
| `src/utils/ethiopianCalendar.js:26` | [NEVER-REVIEWED] | Utils & stores | ግንቦት | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ' |
| `src/utils/ethiopianCalendar.js:26` | [NEVER-REVIEWED] | Utils & stores | ሰኔ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ' |
| `src/utils/ethiopianCalendar.js:26` | [NEVER-REVIEWED] | Utils & stores | ሐምሌ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ' |
| `src/utils/ethiopianCalendar.js:26` | [NEVER-REVIEWED] | Utils & stores | ነሐሴ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ' |
| `src/utils/ethiopianCalendar.js:26` | [NEVER-REVIEWED] | Utils & stores | ጳጉሜ | 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ' |
| `src/utils/ethiopianCalendar.js:53` | [NEVER-REVIEWED] | Utils & stores | ጠዋት | MORNING: 'ጠዋት',   // 6AM–11:59AM (Western) |
| `src/utils/ethiopianCalendar.js:54` | [VERIFIED] | Utils & stores | ቀን | DAY: 'ቀን',         // 12PM–5:59PM |
| `src/utils/ethiopianCalendar.js:55` | [NEVER-REVIEWED] | Utils & stores | ማታ | EVENING: 'ማታ',     // 6PM–11:59PM |
| `src/utils/ethiopianCalendar.js:56` | [NEVER-REVIEWED] | Utils & stores | ሌሊት | NIGHT: 'ሌሊት',     // 12AM–5:59AM |
| `src/utils/ethiopianCalendar.js:114` | [VERIFIED] | Utils & stores | ዛሬ | : { today: 'ዛሬ', tomorrow: 'ነገ', nextWeek: 'ሳም' }; |
| `src/utils/ethiopianCalendar.js:114` | [NEVER-REVIEWED] | Utils & stores | ነገ | : { today: 'ዛሬ', tomorrow: 'ነገ', nextWeek: 'ሳም' }; |
| `src/utils/ethiopianCalendar.js:114` | [NEVER-REVIEWED] | Utils & stores | ሳም | : { today: 'ዛሬ', tomorrow: 'ነገ', nextWeek: 'ሳም' }; |
| `src/utils/payPageLink.js:56` | [NEVER-REVIEWED] | Utils & stores | ሰላም! ለ${who} የካቶርን ክፈያ በዚህ ማገናኛ መክፈል ይችላሉ። የሚከፈል መጠን: ${amt} ብር። | return `ሰላም! ለ${who} የካቶርን ክፈያ በዚህ ማገናኛ መክፈል ይችላሉ። የሚከፈል መጠን: ${amt} ብር።`; |
| `src/utils/photoProof.js:65` | [NEVER-REVIEWED] | Utils & stores | ${count} ፎቶ${count === 1 ? '' : 'ዎች'} | if (lang === 'am') return `${count} ፎቶ${count === 1 ? '' : 'ዎች'}`; |
| `src/utils/reminders.js:18` | [NEVER-REVIEWED] | Utils & stores | ሰላም {name}፣ ለ{shop} {amount} ብር ዱቤ አለዎት። ሲቻልዎ ያስታውሱ። እናመሰግናለን። | am: 'ሰላም {name}፣ ለ{shop} {amount} ብር ዱቤ አለዎት። ሲቻልዎ ያስታውሱ። እናመሰግናለን።', |
| `src/utils/reminders.js:24` | [NEVER-REVIEWED] | Utils & stores | ሰላም {name}፣ ለ{shop} {amount} ብር ዱቤ ይከፍሉ። እባክዎ በቅርብ ይምጡ። | am: 'ሰላም {name}፣ ለ{shop} {amount} ብር ዱቤ ይከፍሉ። እባክዎ በቅርብ ይምጡ።', |
| `src/utils/reminders.js:30` | [NEVER-REVIEWED] | Utils & stores | ሰላም {name}፣ የ{amount} ብር ዱቤ ለ{shop} አልተከፈለም። እባክዎ ዛሬ ያስተናግዱ። | am: 'ሰላም {name}፣ የ{amount} ብር ዱቤ ለ{shop} አልተከፈለም። እባክዎ ዛሬ ያስተናግዱ።', |
| `src/utils/shopStory.js:145` | [NEVER-REVIEWED] | Reports & story | የሚጠበቅ: ${formatCurrency(cashExpected, lang)} | ? `የሚጠበቅ: ${formatCurrency(cashExpected, lang)}` |
| `src/utils/shopStory.js:171` | [NEVER-REVIEWED] | Reports & story | ${overdueCount} ደንበኛ ይሄዳቸዋል | ? `${overdueCount} ደንበኛ ይሄዳቸዋል` |
| `src/utils/shopStory.js:174` | [NEVER-REVIEWED] | Reports & story | ጠቅላላ: ${formatCurrency(overdueAmount, lang)} | ? `ጠቅላላ: ${formatCurrency(overdueAmount, lang)}` |
| `src/utils/shopStory.js:188` | [NEVER-REVIEWED] | Reports & story | በአጠቃላይ ${avgSalesCount} ሽያጭ ይሆናል · ${salesCount} ብቻ | ? `በአጠቃላይ ${avgSalesCount} ሽያጭ ይሆናል · ${salesCount} ብቻ` |
| `src/utils/shopStory.js:202` | [NEVER-REVIEWED] | Reports & story | በአጠቃላይ ${formatCurrency(avgExpenses, lang)} · ዛሬ ${formatCurrency(expenses, lang)} | ? `በአጠቃላይ ${formatCurrency(avgExpenses, lang)} · ዛሬ ${formatCurrency(expenses, lang)}` |
| `src/utils/shopStory.js:231` | [NEVER-REVIEWED] | Reports & story | ${formatCurrency(cur, lang)} ሽያጭ — ከቀዳሚ ጊዜ ጋር ለማነጻጸር አዲስ ነው | ? `${formatCurrency(cur, lang)} ሽያጭ — ከቀዳሚ ጊዜ ጋር ለማነጻጸር አዲስ ነው` |
| `src/utils/shopStory.js:241` | [NEVER-REVIEWED] | Reports & story | ${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ${pct}% ጨምሯል 📈 | ? `${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ${pct}% ጨምሯል 📈` |
| `src/utils/shopStory.js:249` | [NEVER-REVIEWED] | Reports & story | ${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ${Math.abs(pct)}% ቀንሷል 📉 | ? `${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ${Math.abs(pct)}% ቀንሷል 📉` |
| `src/utils/shopStory.js:256` | [NEVER-REVIEWED] | Reports & story | ${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ጋር ተመሳሳይ ነው | ? `${formatCurrency(cur, lang)} — ከቀዳሚ ጊዜ ጋር ተመሳሳይ ነው` |
| `src/utils/shopStory.js:282` | [NEVER-REVIEWED] | Reports & story | አንድ ቀሪ ሥራ፦ ገንዘብህን ቆጥር | ? 'አንድ ቀሪ ሥራ፦ ገንዘብህን ቆጥር' |
| `src/utils/shopStory.js:291` | [NEVER-REVIEWED] | Reports & story | ዛሬ የሱቅህ ቀን አሁንም አልተዘጋም | ? 'ዛሬ የሱቅህ ቀን አሁንም አልተዘጋም' |
| `src/utils/shopStory.js:300` | [NEVER-REVIEWED] | Reports & story | ገንዘብ አይዛመድም፦ ልዩነቱ ${formatCurrency(Math.abs(cashVariance), lang)} | ? `ገንዘብ አይዛመድም፦ ልዩነቱ ${formatCurrency(Math.abs(cashVariance), lang)}` |
| `src/utils/shopStory.js:309` | [NEVER-REVIEWED] | Reports & story | ${unconfirmedStaff.length} ሰራተኛ ገንዘብ አላስረከበም | ? `${unconfirmedStaff.length} ሰራተኛ ገንዘብ አላስረከበም` |
| `src/utils/shopStory.js:318` | [NEVER-REVIEWED] | Reports & story | ${overdueCount} ደንበኛ ዕዳ አለባቸው | ? `${overdueCount} ደንበኛ ዕዳ አለባቸው` |
| `src/utils/shopStory.js:327` | [NEVER-REVIEWED] | Reports & story | ዛሬ ገና ምንም ሽያጭ የለም | ? 'ዛሬ ገና ምንም ሽያጭ የለም' |
| `src/utils/shopStory.js:335` | [NEVER-REVIEWED] | Reports & story | ሁሉም ደህና ነው፦ ${salesCount} ሽያጮች፣ ${formatCurrency(cashExpected, lang)} ጥሬ ገንዘብ | ? `ሁሉም ደህና ነው፦ ${salesCount} ሽያጮች፣ ${formatCurrency(cashExpected, lang)} ጥሬ ገንዘብ` |
| `src/utils/shopStory.js:365` | [NEVER-REVIEWED] | Reports & story | ዛሬ ምንም ሽያጭ አልተከናወነም | parts.push('ዛሬ ምንም ሽያጭ አልተከናወነም'); |
| `src/utils/shopStory.js:367` | [NEVER-REVIEWED] | Reports & story | ዛሬ ${salesCount} ሽያጮች ተመዝግበዋል፣ ${formatCurrency(totalSold, lang)} | parts.push(`ዛሬ ${salesCount} ሽያጮች ተመዝግበዋል፣ ${formatCurrency(totalSold, lang)}`); |
| `src/utils/shopStory.js:369` | [NEVER-REVIEWED] | Reports & story | ዛሬ ${salesCount} ሽያጮች፣ ${formatCurrency(totalSold, lang)} | parts.push(`ዛሬ ${salesCount} ሽያጮች፣ ${formatCurrency(totalSold, lang)}`); |
| `src/utils/shopStory.js:373` | [NEVER-REVIEWED] | Reports & story | ፣ | const names = staffSummary.staff.map(s => s.name).join('፣ '); |
| `src/utils/shopStory.js:374` | [NEVER-REVIEWED] | Reports & story | ${names} ሸጠዋል | parts.push(`${names} ሸጠዋል`); |
| `src/utils/shopStory.js:378` | [NEVER-REVIEWED] | Reports & story | ${formatCurrency(creditCollected, lang)} ዕዳ ተሰብስቧል | parts.push(`${formatCurrency(creditCollected, lang)} ዕዳ ተሰብስቧል`); |
| `src/utils/shopStory.js:382` | [NEVER-REVIEWED] | Reports & story | ገንዘብ በትክክል ተጣጥሟል | parts.push('ገንዘብ በትክክል ተጣጥሟል'); |
| `src/utils/shopStory.js:384` | [NEVER-REVIEWED] | Reports & story | ገንዘብ አልተጣጣመም፦ ልዩነቱ ${formatCurrency(Math.abs(cashVariance), lang)} | parts.push(`ገንዘብ አልተጣጣመም፦ ልዩነቱ ${formatCurrency(Math.abs(cashVariance), lang)}`); |
| `src/utils/shopStory.js:388` | [NEVER-REVIEWED] | Reports & story | ${formatCurrency(metrics.spentToday \|\| 0, lang)} ወጪ ተደርጓል | parts.push(`${formatCurrency(metrics.spentToday \|\| 0, lang)} ወጪ ተደርጓል`); |
| `src/utils/shopStory.js:391` | [NEVER-REVIEWED] | Reports & story | ። | return parts.join('። ') + '።'; |
| `src/utils/shopStory.js:391` | [NEVER-REVIEWED] | Reports & story | ። | return parts.join('። ') + '።'; |
| `src/utils/shopStory.js:455` | [NEVER-REVIEWED] | Reports & story | ሽያጭ ከትናንት ${pct}% ጨምሯል | ? `ሽያጭ ከትናንት ${pct}% ጨምሯል` |
| `src/utils/shopStory.js:462` | [NEVER-REVIEWED] | Reports & story | ሽያጭ ከትናንት ${Math.abs(pct)}% ቀንሷል | ? `ሽያጭ ከትናንት ${Math.abs(pct)}% ቀንሷል` |
| `src/utils/shopStory.js:469` | [NEVER-REVIEWED] | Reports & story | ሽያጭ ከትናንት ጋር ሲነጻጸር የተረጋጋ ነው | ? `ሽያጭ ከትናንት ጋር ሲነጻጸር የተረጋጋ ነው` |
| `src/utils/shopStory.js:488` | [NEVER-REVIEWED] | Reports & story | ${topName} በብዛት ተሽጧል፦ ${formatCurrency(topAmount, lang)} | ? `${topName} በብዛት ተሽጧል፦ ${formatCurrency(topAmount, lang)}` |
| `src/utils/shopStory.js:499` | [NEVER-REVIEWED] | Reports & story | ${top.name} ${formatCurrency(top.sold, lang)} ሸጠዋል — ከፍተኛ ሻጭ | ? `${top.name} ${formatCurrency(top.sold, lang)} ሸጠዋል — ከፍተኛ ሻጭ` |
| `src/utils/shopStory.js:509` | [NEVER-REVIEWED] | Reports & story | ${formatCurrency(creditCollected, lang)} ዕዳ ሰብስበሃል | ? `${formatCurrency(creditCollected, lang)} ዕዳ ሰብስበሃል` |
| `src/utils/shopStory.js:516` | [NEVER-REVIEWED] | Reports & story | ${overdueCount} ደንበኛ ዕዳ አለባቸው — ማስታወስ ያስፈልጋል | ? `${overdueCount} ደንበኛ ዕዳ አለባቸው — ማስታወስ ያስፈልጋል` |
| `src/utils/shopStory.js:526` | [NEVER-REVIEWED] | Reports & story | ዛሬ ምንም ልዩ ነገር አልተስተዋለም | ? 'ዛሬ ምንም ልዩ ነገር አልተስተዋለም' |
| `src/utils/useAutoBackup.js:103` | [NEVER-REVIEWED] | Utils & stores | ✓ በሂሳብ ቤት መደቃቀፋ ተሳክቷል | ? '✓ በሂሳብ ቤት መደቃቀፋ ተሳክቷል' |

### 5.2 Paired inline strings

| Anchor | Status | Shape | Screen | English | Amharic |
| --- | --- | --- | --- | --- | --- |
| `src/components/ActivityPanel.jsx:56` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Loading activity... | በመጫን ላይ... |
| `src/components/ActivityPanel.jsx:65` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Could not load activity | ስህተት |
| `src/components/ActivityPanel.jsx:76` | [NEVER-REVIEWED] | `inline-ternary` | Customers | No admin actions yet | ምንም እርምጃ የለም |
| `src/components/ActivityPanel.jsx:79` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Team actions across all shops will appear here. | የቡድን እርምጃዎች እዚህ ይታያሉ። |
| `src/components/ActivityPanel.jsx:88` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Team activity (admin shop logs) | የቡድን እርምጃ (አድሚን ሾፕ ሎግ) |
| `src/components/AddProviderButton.jsx:102` | [NEVER-REVIEWED] | `inline-ternary` | Other | Add payment method | መክፈያ ዘዴ ጨምር |
| `src/components/AddProviderButton.jsx:142` | [VERIFIED] | `inline-ternary` | Other | Bank | ባንክ |
| `src/components/AddProviderButton.jsx:156` | [VERIFIED] | `inline-ternary` | Other | Wallet | ዋሌት |
| `src/components/AddProviderButton.jsx:166` | [NEVER-REVIEWED] | `inline-ternary` | Other | e.g. Zemen Bank | ስም ያስገቡ... |
| `src/components/AddProviderButton.jsx:223` | [NEVER-REVIEWED] | `inline-ternary` | Other | Add | ጨምር |
| `src/components/AdminDashboard.jsx:93` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Couldn’t load | ስህተት |
| `src/components/AdminDashboard.jsx:96` | [VERIFIED] | `inline-ternary` | Admin | Retry | እንደገና ሞክር |
| `src/components/AdminDashboard.jsx:193` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Updated ${relTime(lastUpdated, nowTick)} | የተዘመነው ${relTime(lastUpdated, nowTick)} |
| `src/components/AdminDashboard.jsx:194` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Refresh | አዘምን |
| `src/components/AdminDashboard.jsx:200` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Platform Numbers | አጠቃላይ |
| `src/components/AdminDashboard.jsx:236` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Shop Health Table | የሱቅ ጤና |
| `src/components/AdminDashboard.jsx:251` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Search shops... | መፈላገት ሱቅ... |
| `src/components/AdminDashboard.jsx:272` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Open | ክፈት |
| `src/components/AdminDashboard.jsx:278` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No shops found | ምንም ሱቅ አልተገኘም |
| `src/components/AdminDashboard.jsx:289` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Load more | ተጨማሪ ጫን |
| `src/components/AdminDashboard.jsx:296` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Feature Adoption | ባህሪያት |
| `src/components/AdminDashboard.jsx:311` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Friction Summary | ጥርጣሬዎች |
| `src/components/AdminPortal.jsx:48` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Platform admin · shops · frictions · comms | የመሣሪያ ስርዓት አስተዳደር |
| `src/components/AdminPortal.jsx:53` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Open app | ወደ መተግበሪያው |
| `src/components/AdminPortal.jsx:113` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Google sign-in not configured | የ Google መግቢያ አይተዋወቅም |
| `src/components/AdminPortal.jsx:126` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Sign in with Google | በ Google ይግቡ |
| `src/components/AdminPortal.jsx:170` | [NEVER-REVIEWED] | `inline-ternary` | Admin | or | ወይም |
| `src/components/AdminPortal.jsx:177` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Admin access required | የአስተዳደሪ መዳረሻ የለም |
| `src/components/AdminShopDetail.jsx:175` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Loading shop details... | ሱፍ በመ ይሄዳል... |
| `src/components/AdminShopDetail.jsx:190` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Back to Dashboard | ወደ ድርጅት ውብህ |
| `src/components/AdminShopDetail.jsx:195` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Actions | ሥሮች |
| `src/components/AdminShopDetail.jsx:195` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Activity | እንቅስቃሴ |
| `src/components/AdminShopDetail.jsx:195` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Comms | መገናኛ |
| `src/components/AdminShopDetail.jsx:195` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Details | ዝርዝር |
| `src/components/AdminShopDetail.jsx:195` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Tickets | ድጋፍ |
| `src/components/AdminShopDetail.jsx:208` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Shop | ሱቅ |
| `src/components/AdminShopDetail.jsx:210` | [NEVER-REVIEWED] | `inline-ternary` | Admin | new | አዲስ |
| `src/components/AdminShopDetail.jsx:214` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No Telegram | ቴሌግራም አይደለም |
| `src/components/AdminShopDetail.jsx:214` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Telegram linked | ቴሌግራም ተዣረ |
| `src/components/AdminShopDetail.jsx:223` | [VERIFIED] | `inline-ternary` | Admin | Sales | ሽያጭ |
| `src/components/AdminShopDetail.jsx:224` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Expenses | በሬደር |
| `src/components/AdminShopDetail.jsx:225` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Credit Outstanding | የበለራ ብዬት |
| `src/components/AdminShopDetail.jsx:226` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Transactions | ሁኔታ የሆነ |
| `src/components/AdminShopDetail.jsx:227` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Customers | ደንበሮች |
| `src/components/AdminShopDetail.jsx:228` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Staff | ሰራተኞች |
| `src/components/AdminShopDetail.jsx:242` | [NEVER-REVIEWED] | `inline-ternary` | Admin | ${st.overdueCustomers} customers overdue — ${formatCurrency(st.totalOverdueExposure, l)} exposure | ${st.overdueCustomers} የቆየ ደንበር ይሁዳል ${formatCurrency(st.totalOverdueExposure, l)} |
| `src/components/AdminShopDetail.jsx:254` | [NEVER-REVIEWED] | `inline-ternary` | Admin | PAYMENT BEHAVIOR | የክፍያ ባህሪ |
| `src/components/AdminShopDetail.jsx:275` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Avg pay: ${formatDays(c.avg_pay_days, 'en')} | አማካይ ክፍያ: ${formatDays(c.avg_pay_days, 'am')} |
| `src/components/AdminShopDetail.jsx:276` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Nothing settled yet | ገና አልተከፈለም |
| `src/components/AdminShopDetail.jsx:282` | [NEVER-REVIEWED] | `inline-ternary` | Admin | on time | በወቅቱ |
| `src/components/AdminShopDetail.jsx:302` | [NEVER-REVIEWED] | `inline-ternary` | Admin | TEAM MEMBERS | ቡድን ዳታ |
| `src/components/AdminShopDetail.jsx:321` | [NEVER-REVIEWED] | `inline-ternary` | Admin | BANK AGREEMENTS | ቦክር ዝሃመ |
| `src/components/AdminShopDetail.jsx:330` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No | አይደለም |
| `src/components/AdminShopDetail.jsx:330` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Sales: | ስales: |
| `src/components/AdminShopDetail.jsx:330` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Yes | አዎን |
| `src/components/AdminShopDetail.jsx:331` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Credit: | ቪያስ: |
| `src/components/AdminShopDetail.jsx:331` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No | አይደለም |
| `src/components/AdminShopDetail.jsx:331` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Yes | አዎን |
| `src/components/AdminShopDetail.jsx:348` | [NEVER-REVIEWED] | `inline-ternary` | Admin | SEND TARGETED MESSAGE | መልዥ መላስ |
| `src/components/AdminShopDetail.jsx:354` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Title | ርዕስ |
| `src/components/AdminShopDetail.jsx:360` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Message body | መልእክት መረጃ |
| `src/components/AdminShopDetail.jsx:371` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Sent to ${msgResult.sent}/${msgResult.total} shop | ተላክ {msgResult.sent}/${msgResult.total} ሱቍን |
| `src/components/AdminShopDetail.jsx:372` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Failed: ${msgResult.error} | አልተሳከም: ${msgResult.error} |
| `src/components/AdminShopDetail.jsx:384` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Send to This Shop | ላውድድር መላክ |
| `src/components/AdminShopDetail.jsx:393` | [NEVER-REVIEWED] | `inline-ternary` | Admin | ACTIVITY LOG | የእንቅስቃሴ መዝለያ |
| `src/components/AdminShopDetail.jsx:398` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Loading... | በመጫን ላይ... |
| `src/components/AdminShopDetail.jsx:403` | [NEVER-REVIEWED] | `inline-ternary` | Admin | ${violations.length} blocked attempts | የተከለከሉ ሙከራዎች: ${violations.length} |
| `src/components/AdminShopDetail.jsx:404` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Permission probes detected but blocked by local policy. | የፍተና ሙከራዎች ተገኝተዋል ነገር ግን ተከልክለዋል |
| `src/components/AdminShopDetail.jsx:408` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No activity recorded | ምንም እንቅስቃሴ የለም |
| `src/components/AdminShopDetail.jsx:429` | [NEVER-REVIEWED] | `inline-ternary` | Admin | THIS SHOP’S SUPPORT | የዚህ ሱቅ ድጋፍ |
| `src/components/AdminShopDetail.jsx:442` | [NEVER-REVIEWED] | `inline-ternary` | Admin | COMMUNICATION HEALTH | የመገናኛ ጤና |
| `src/components/AdminShopDetail.jsx:445` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Disabled | ዝጋውነት |
| `src/components/AdminShopDetail.jsx:445` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Enabled | ይሰራል |
| `src/components/AdminShopDetail.jsx:445` | [NEVER-REVIEWED] | `inline-ternary` | Admin | SMS (Ethio Telecom) | SMS (Ethio Telecom) |
| `src/components/AdminShopDetail.jsx:445` | [NEVER-REVIEWED] | `inline-ternary` | Admin | used | የተጠቀመ |
| `src/components/AdminShopDetail.jsx:446` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Linked | ተያይዟል |
| `src/components/AdminShopDetail.jsx:446` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Not linked | አይያይዝም |
| `src/components/AdminShopDetail.jsx:446` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Owner Telegram | የባለቤት ቴሌግራም |
| `src/components/AdminShopDetail.jsx:447` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Customer Telegram | የሰራተኛ ቴሌግራም |
| `src/components/AdminShopDetail.jsx:448` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Reminder delivery failures | የማስታወቂያ አልተሳካም |
| `src/components/AdminShopDetail.jsx:449` | [NEVER-REVIEWED] | `inline-ternary` | Admin | SMS & Telegram reminders are sent to this shop’s customers. | SMS እና ቴሌግራም ማስታወሻዎች ለዚህ ሱቅ ይላካሉ። |
| `src/components/AdminShopDetail.jsx:457` | [NEVER-REVIEWED] | `inline-ternary` | Admin | ADMIN ACTIONS | የአስተዳዳሪ ሥራዎች |
| `src/components/AdminShopDetail.jsx:462` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Reset SMS quota | የSMS ኛዎታ ዳግም ጀምር |
| `src/components/AdminShopDetail.jsx:463` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Resets this shop’s monthly SMS usage to zero. | የወር የSMS ኛዎታ ወደ ዜሮ ይመለሳል። |
| `src/components/AdminShopDetail.jsx:465` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Reset quota | ኛዎታ ዳግም ጀምር |
| `src/components/AdminShopDetail.jsx:472` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Reach owner | ወደ ባለቤት ማስታወቂያ |
| `src/components/AdminShopDetail.jsx:473` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Sends via linked Telegram, SMS fallback, or returns a manual link. | በተያያዘ ቴሌግራም፣ ወይም SMS ወይም በእጅጉ ማጋሪያ ሊላክ ይችላል። |
| `src/components/AdminShopDetail.jsx:474` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Optional message (leave blank for default) | አማራጭ መልእክት (ባዶ ልቀ) |
| `src/components/AdminShopDetail.jsx:476` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Send to owner | ላባለቤት ላክ |
| `src/components/AdminShopDetail.jsx:480` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Channel: ${nudgeResult.channel} · ${nudgeResult.status} | ቻናል: ${nudgeResult.channel} · ${nudgeResult.status} |
| `src/components/AdminShopDetail.jsx:489` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Resend failed reminders | የእላቂ ማስታወሻዎችን እንደገና ላክ |
| `src/components/AdminShopDetail.jsx:490` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Re-sends Telegram/SMS to this shop’s customers whose last reminder failed. | ለዚህ ሱቅ የተከለከሉ የመልእክት ማስታወሻዎችን እንደገና ይላካል። |
| `src/components/AdminShopDetail.jsx:492` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Resend failed | እንደገና ላክ |
| `src/components/AdminShopDetail.jsx:497` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Scanned: ${resendResult.scanned} · Sent: ${resendResult.sent} · Failed: ${resendResult.failed} | ተራው: ${resendResult.scanned} · ተላከ: ${resendResult.sent} · አልተሳካም: ${resendResult.failed} |
| `src/components/AdminShopDetail.jsx:505` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Admin notes | የአስተዳዳሪ ማስታወሻዎች |
| `src/components/AdminShopDetail.jsx:506` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Write a private note... | ማስታወሻ ይጻፉ... |
| `src/components/AdminShopDetail.jsx:508` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Add note | ማስታወሻ ጨምር |
| `src/components/AdminShopDetail.jsx:518` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No notes yet | ምንም ማስታወሻ የለም |
| `src/components/AdminShopDetail.jsx:524` | [NEVER-REVIEWED] | `inline-ternary` | Admin | OUTREACH LOG | የክኢያ መዝለያ |
| `src/components/AdminShopDetail.jsx:533` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No outreach yet | ምንም ክኢያ የለም |
| `src/components/analytics/SimpleAnalytics.jsx:111` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Loading... | በመጫን ላይ... |
| `src/components/analytics/SimpleAnalytics.jsx:123` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | No analytics data available | ምንም መረጃ የለም |
| `src/components/analytics/SimpleAnalytics.jsx:144` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Usage Analytics | የአጠቃቀም ትንተና |
| `src/components/analytics/SimpleAnalytics.jsx:153` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Sessions | ክፍለ ጊዜዎች |
| `src/components/analytics/SimpleAnalytics.jsx:158` | [VERIFIED] | `inline-ternary` | Reports & story | Today | ዛሬ |
| `src/components/analytics/SimpleAnalytics.jsx:162` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Last 7 Days | ባለፉት 7 ቀናት |
| `src/components/analytics/SimpleAnalytics.jsx:166` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Last 30 Days | ባለፉት 30 ቀናት |
| `src/components/analytics/SimpleAnalytics.jsx:175` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Transactions | ግብይቶች |
| `src/components/analytics/SimpleAnalytics.jsx:180` | [VERIFIED] | `inline-ternary` | Reports & story | Today | ዛሬ |
| `src/components/analytics/SimpleAnalytics.jsx:184` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Last 7 Days | ባለፉት 7 ቀናት |
| `src/components/analytics/SimpleAnalytics.jsx:193` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Voice Usage | የድምጽ አጠቃቀም |
| `src/components/analytics/SimpleAnalytics.jsx:200` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | of | ከ |
| `src/components/analytics/SimpleAnalytics.jsx:200` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | transactions | ግብይቶች |
| `src/components/analytics/SimpleAnalytics.jsx:210` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | All Events | ሁሉም ክስተቶች |
| `src/components/AppBottomNav.jsx:6` | [NEVER-REVIEWED] | `locale-object` | App shell | Today | የዛሬ |
| `src/components/AppBottomNav.jsx:7` | [VERIFIED] | `locale-object` | App shell | Credit | ዱቤ |
| `src/components/AppBottomNav.jsx:8` | [VERIFIED] | `locale-object` | App shell | Report | ሪፖርት |
| `src/components/AppBottomNav.jsx:9` | [NEVER-REVIEWED] | `locale-object` | App shell | Staff | ሰራተኞች |
| `src/components/AppBottomNav.jsx:10` | [VERIFIED] | `locale-object` | App shell | More | ተጨማሪ |
| `src/components/AppHeader.jsx:141` | [NEVER-REVIEWED] | `inline-ternary` | App shell | Notifications | ማስጠንቂቾች |
| `src/components/AppShell.jsx:1180` | [VERIFIED] | `inline-ternary` | Other | Entry deleted | ተሰርዟል |
| `src/components/AppShell.jsx:1188` | [NEVER-REVIEWED] | `inline-ternary` | Other | Restored ✓ | ተመልሷል ✓ |
| `src/components/AppShell.jsx:1192` | [VERIFIED] | `inline-ternary` | Other | Undo | መልስ |
| `src/components/AppShell.jsx:1462` | [NEVER-REVIEWED] | `inline-ternary` | Other | All reminders sent | ሁሉም ማሳሰቢያዎች ተልከዋል |
| `src/components/AppShell.jsx:1638` | [VERIFIED] | `inline-ternary` | Other | Undo | መልስ |
| `src/components/BusinessSelector.jsx:72` | [NEVER-REVIEWED] | `t-helper` | Other | Switch shop | ሱቅ ቀይር |
| `src/components/CameraCapture.jsx:133` | [NEVER-REVIEWED] | `inline-ternary` | Other | Take a photo | ፎቶ ያንሱ |
| `src/components/CameraCapture.jsx:138` | [VERIFIED] | `inline-ternary` | Other | Close | ዝጋ |
| `src/components/CameraCapture.jsx:161` | [NEVER-REVIEWED] | `inline-ternary` | Other | Opening camera… | ካሜራ እየተከፈተ… |
| `src/components/CameraCapture.jsx:170` | [NEVER-REVIEWED] | `inline-ternary` | Other | Camera permission denied | የካሜራ ፍቃድ አልተሰጠም |
| `src/components/CameraCapture.jsx:171` | [NEVER-REVIEWED] | `inline-ternary` | Other | Camera unavailable | ካሜራ መክፈት አልተቻለም |
| `src/components/CameraCapture.jsx:188` | [NEVER-REVIEWED] | `inline-ternary` | Other | Choose from gallery | ከማከማቻ ይምረጡ |
| `src/components/CameraCapture.jsx:207` | [NEVER-REVIEWED] | `inline-ternary` | Other | Gallery | ጋለሪ |
| `src/components/CameraCapture.jsx:218` | [NEVER-REVIEWED] | `inline-ternary` | Other | Capture | ፎቶ አንሳ |
| `src/components/CameraCapture.jsx:236` | [NEVER-REVIEWED] | `inline-ternary` | Other | Flip camera | ካሜራ ቀይር |
| `src/components/ConfirmDialog.jsx:53` | [VERIFIED] | `inline-ternary` | Other | Cancel | ሰርዝ |
| `src/components/ConfirmDialog.jsx:60` | [NEVER-REVIEWED] | `inline-ternary` | Other | Confirm | አረጋግጥ |
| `src/components/CreditTab.jsx:55` | [NEVER-REVIEWED] | `inline-ternary` | Other | ${skipped} overdue — no contact info to remind | ${skipped} የዘገዩ ደንበኞች አሏቸው ግን ስልክ ወይም ቴሌግራም የላቸውም |
| `src/components/CreditTab.jsx:56` | [NEVER-REVIEWED] | `inline-ternary` | Other | No overdue customers | ምንም የዘገዩ ደንበኞች የሉም |
| `src/components/CustomerDetail.jsx:297` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Back · Customers | ተመለስ · ደንበኞች |
| `src/components/CustomerDetail.jsx:320` | [VERIFIED] | `inline-ternary` | Customers | SETTLED | ተከፍሏል |
| `src/components/CustomerDetail.jsx:331` | [NEVER-REVIEWED] | `inline-ternary` | Customers | PROMISE | ተስፋ |
| `src/components/CustomerDetail.jsx:400` | [NEVER-REVIEWED] | `inline-ternary` | Customers | No phone or Telegram | ስልክ ወይም ቴሌግራም የለም |
| `src/components/CustomerDetail.jsx:412` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Edit customer | አስተካክል |
| `src/components/CustomerDetail.jsx:484` | [VERIFIED] | `inline-ternary` | Customers | Settled | ተከፍሏል |
| `src/components/CustomerDetail.jsx:487` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Due | የሚከፍለው |
| `src/components/CustomerDetail.jsx:517` | [VERIFIED] | `inline-ternary` | Customers | Settled | ተከፍሏል |
| `src/components/CustomerDetail.jsx:518` | [NEVER-REVIEWED] | `inline-ternary` | Customers | You are owed | ለእኔ ይከፍላሉ |
| `src/components/CustomerDetail.jsx:543` | [VERIFIED] | `inline-ternary` | Customers | Paid | ተከፍሏል |
| `src/components/CustomerDetail.jsx:558` | [VERIFIED] | `inline-ternary` | Customers | Settled | ተከፍሏል |
| `src/components/CustomerDetail.jsx:559` | [NEVER-REVIEWED] | `inline-ternary` | Customers | You are owed | ለእኔ ይከፍላሉ |
| `src/components/CustomerDetail.jsx:587` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Avg pay | አማካይ ክፍያ |
| `src/components/CustomerDetail.jsx:603` | [VERIFIED] | `inline-ternary` | Customers | Balance Fully Paid | ሙሉ ተከፍሏል |
| `src/components/CustomerDetail.jsx:645` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Mark Fully Paid | ሙሉ ይከፍሉ |
| `src/components/CustomerDetail.jsx:670` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Promise | ቃል የተገባ |
| `src/components/CustomerDetail.jsx:692` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Call | ለመደወል |
| `src/components/CustomerDetail.jsx:725` | [NEVER-REVIEWED] | `inline-ternary` | Customers | More actions | ተጨማሪ እርምጃዎች |
| `src/components/CustomerDetail.jsx:741` | [VERIFIED] | `inline-ternary` | Customers | More | ተጨማሪ |
| `src/components/CustomerDetail.jsx:764` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Missed promise — due ${formatEthiopian(promiseDateVal)} | የጠበቀው ቀን አልፏል — ${formatEthiopian(promiseDateVal)} |
| `src/components/CustomerDetail.jsx:766` | [VERIFIED] | `inline-ternary` | Customers | Promised to pay today | ዛሬ ይከፍላል ብሏል |
| `src/components/CustomerDetail.jsx:767` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Promised to pay by ${formatEthiopian(promiseDateVal)} | እስከ ${formatEthiopian(promiseDateVal)} ይከፍላል ብሏል |
| `src/components/CustomerDetail.jsx:770` | [VERIFIED] | `inline-ternary` | Customers | Clear | አስወግድ |
| `src/components/CustomerDetail.jsx:802` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Timeline | ታሪክ |
| `src/components/CustomerDetail.jsx:803` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Promises | ቃል የተገባ |
| `src/components/CustomerDetail.jsx:804` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Notes | ማስታወሻዎች |
| `src/components/CustomerDetail.jsx:846` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Follow-up | ተከታተል |
| `src/components/CustomerDetail.jsx:874` | [VERIFIED] | `inline-ternary` | Customers | Promised to pay today | ዛሬ ይከፍላል ብሏል |
| `src/components/CustomerDetail.jsx:893` | [VERIFIED] | `inline-ternary` | Customers | Clear | አስወግድ |
| `src/components/CustomerDetail.jsx:906` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Record a Promise | ቃል የተገባ ይመዝግቡ |
| `src/components/CustomerDetail.jsx:922` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Record Promise to Pay | ቃል የተገባ ይመዝግቡ |
| `src/components/CustomerDetail.jsx:945` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Amount (optional) | መጠን (ምርጫ) |
| `src/components/CustomerDetail.jsx:1021` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Past Promises | ያለፉ ቃል የተገባ |
| `src/components/CustomerDetail.jsx:1028` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Promise | ቃል የተገባ |
| `src/components/CustomerDetail.jsx:1032` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Cleared | ተሰረዘ |
| `src/components/CustomerDetail.jsx:1032` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Missed | ተጠራቀመ |
| `src/components/CustomerDetail.jsx:1032` | [VERIFIED] | `inline-ternary` | Customers | Paid | ተከፍሏል |
| `src/components/CustomerDetail.jsx:1051` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Timeline | መዝገብ |
| `src/components/CustomerDetail.jsx:1063` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Tap row to edit | ለማስተካከል ይንኩ |
| `src/components/CustomerDetail.jsx:1079` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Search items... | እቃ ይፈልጉ... |
| `src/components/CustomerDetail.jsx:1098` | [NEVER-REVIEWED] | `inline-ternary` | Customers | All | ሁሉም |
| `src/components/CustomerDetail.jsx:1099` | [VERIFIED] | `inline-ternary` | Customers | Credits | ዱቤ |
| `src/components/CustomerDetail.jsx:1100` | [VERIFIED] | `inline-ternary` | Customers | Payments | ክፍያ |
| `src/components/CustomerDetail.jsx:1127` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Filter | ማጣሪያ |
| `src/components/CustomerDetail.jsx:1132` | [NEVER-REVIEWED] | `inline-ternary` | Customers | All time | ሁሉም ጊዜ |
| `src/components/CustomerDetail.jsx:1132` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Last 30 days | የመጨረሻ 30 ቀናት |
| `src/components/CustomerDetail.jsx:1132` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Last 90 days | የመጨረሻ 90 ቀናት |
| `src/components/CustomerDetail.jsx:1132` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Last year | የመጨረሻ አመት |
| `src/components/CustomerDetail.jsx:1163` | [NEVER-REVIEWED] | `inline-ternary` | Customers | No entries found | ምንም ውጤት አልተገኘም |
| `src/components/CustomerDetail.jsx:1182` | [VERIFIED] | `inline-ternary` | Customers | Payment | ክፍያ |
| `src/components/CustomerDetail.jsx:1183` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Reversal | ተመላሽ |
| `src/components/CustomerDetail.jsx:1184` | [VERIFIED] | `inline-ternary` | Customers | Credit | ዱቤ |
| `src/components/CustomerDetail.jsx:1187` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Payment received | ክፍያ ተቀብሏል |
| `src/components/CustomerDetail.jsx:1189` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Reversed | ተመላሽ ተደርጓል |
| `src/components/CustomerDetail.jsx:1190` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Credit given | ዱቤ ተሰጥቷል |
| `src/components/CustomerDetail.jsx:1193` | [NEVER-REVIEWED] | `inline-ternary` | Customers | View payment photo | የክፍያ ፎቶ ይመልከቱ |
| `src/components/CustomerDetail.jsx:1194` | [NEVER-REVIEWED] | `inline-ternary` | Customers | View item photo | የዕቃ ፎቶ ይመልከቱ |
| `src/components/CustomerDetail.jsx:1201` | [NEVER-REVIEWED] | `inline-ternary` | Customers | entries | መዝገብ |
| `src/components/CustomerDetail.jsx:1243` | [NEVER-REVIEWED] | `inline-ternary` | Customers | No notes yet | ምንም ማስታወሻ የለም |
| `src/components/CustomerDetail.jsx:1267` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Edit | አስተካክል |
| `src/components/CustomerDetail.jsx:1268` | [VERIFIED] | `inline-ternary` | Customers | Delete | ሰርዝ |
| `src/components/CustomerDetail.jsx:1280` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Write a note... | ማስታወሻ ይጻፉ... |
| `src/components/CustomerDetail.jsx:1289` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Add note | ጨምር |
| `src/components/CustomerDetail.jsx:1367` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Archive | አርክስ |
| `src/components/CustomerDetail.jsx:1388` | [VERIFIED] | `inline-ternary` | Customers | Restore | መልስ |
| `src/components/CustomerDetail.jsx:1389` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Archive | አርክስ |
| `src/components/CustomerDetail.jsx:1481` | [NEVER-REVIEWED] | `inline-ternary` | Customers | More actions | ተጨማሪ እርምጃዎች |
| `src/components/CustomerDetail.jsx:1486` | [VERIFIED] | `inline-ternary` | Customers | Close | ዝጋ |
| `src/components/CustomerDetail.jsx:1517` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Transfer credit | ዱቤ አስተላልፍ |
| `src/components/CustomerDetail.jsx:1542` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Telegram | ቴሌግራም |
| `src/components/CustomerDetail.jsx:1543` | [VERIFIED] | `inline-ternary` | Customers | Connect Telegram | ቴሌግራም አገናኝ |
| `src/components/CustomerDetail.jsx:1566` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Send Reminder | አስታወስ |
| `src/components/CustomerDetail.jsx:1589` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Edit customer | ደንበኛ አስተካክል |
| `src/components/CustomerDetail.jsx:1613` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Restore customer | ደንበኛ መልስ |
| `src/components/CustomerDetail.jsx:1614` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Archive customer | ደንበኛ አርክስ |
| `src/components/CustomerDetail.jsx:1642` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Balance Settled! | ሙሉ በሙሉ ተከፍሏል! |
| `src/components/CustomerForm.jsx:105` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Edit customer | ደንበኛ አስተካክል |
| `src/components/CustomerForm.jsx:106` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Add customer | ደንበኛ አክል |
| `src/components/CustomerForm.jsx:170` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Photo added | ፎቶ ተጨምሯል |
| `src/components/CustomerForm.jsx:188` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Replace | ቀይር |
| `src/components/CustomerForm.jsx:203` | [VERIFIED] | `inline-ternary` | Customers | Remove | አስወግድ |
| `src/components/CustomerForm.jsx:210` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Photo (optional) | ፎቶ (አማራጭ) |
| `src/components/CustomerForm.jsx:213` | [NEVER-REVIEWED] | `inline-ternary` | Customers | recognize them faster at the counter | በቆጣሪው ላይ ለማወቅ ይረዳዎታል |
| `src/components/CustomerForm.jsx:228` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Add Photo | ፎቶ ይምረጡ |
| `src/components/CustomerForm.jsx:235` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Compressing… | ፎቶ እያዘጋጀ… |
| `src/components/CustomerForm.jsx:252` | [VERIFIED] | `inline-ternary` | Customers | Name | ስም |
| `src/components/CustomerForm.jsx:258` | [VERIFIED] | `inline-ternary` | Customers | e.g. Tigist | ለምሳሌ ትግስት |
| `src/components/CustomerForm.jsx:272` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Phone | ስልክ |
| `src/components/CustomerForm.jsx:274` | [NEVER-REVIEWED] | `inline-ternary` | Customers | for reminders | ለማስታወሻ |
| `src/components/CustomerForm.jsx:338` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Telegram | ቴሌግራም |
| `src/components/CustomerForm.jsx:340` | [NEVER-REVIEWED] | `inline-ternary` | Customers | optional | አማራጭ |
| `src/components/CustomerForm.jsx:365` | [VERIFIED] | `inline-ternary` | Customers | Note | ማስታወሻ |
| `src/components/CustomerForm.jsx:367` | [NEVER-REVIEWED] | `inline-ternary` | Customers | optional | አማራጭ |
| `src/components/CustomerForm.jsx:398` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Update | አስተካክል |
| `src/components/CustomerReminderHistory.jsx:14` | [NEVER-REVIEWED] | `locale-object` | Other | Sent | ተልኳል |
| `src/components/CustomerReminderHistory.jsx:15` | [NEVER-REVIEWED] | `locale-object` | Other | Queued | በመጠባበቅ |
| `src/components/CustomerReminderHistory.jsx:16` | [NEVER-REVIEWED] | `locale-object` | Other | Failed | አልተሳካም |
| `src/components/CustomerReminderHistory.jsx:17` | [NEVER-REVIEWED] | `locale-object` | Other | Skipped | ተሻረ |
| `src/components/CustomerReminderHistory.jsx:33` | [VERIFIED] | `inline-ternary` | Other | today | ዛሬ |
| `src/components/CustomerReminderHistory.jsx:58` | [NEVER-REVIEWED] | `inline-ternary` | Other | Failed to load reminder history | ማስታወሻ ታሪክ መጫን አልተቻለም |
| `src/components/CustomerReminderHistory.jsx:79` | [NEVER-REVIEWED] | `inline-ternary` | Other | No reminders sent | ምንም ማስታወሻ አልተላከም |
| `src/components/CustomerReminderHistory.jsx:107` | [NEVER-REVIEWED] | `inline-ternary` | Other | Reminder history | የማስታወሻ ታሪክ |
| `src/components/CustomerReminderHistory.jsx:158` | [NEVER-REVIEWED] | `inline-ternary` | Other | Error: | ስህተት፦ |
| `src/components/CustomerReminderHistory.jsx:163` | [VERIFIED] | `inline-ternary` | Other | Retry | እንደገና ሞክር |
| `src/components/CustomerReminderHistory.jsx:171` | [NEVER-REVIEWED] | `inline-ternary` | Other | No reminder history | ምንም ማስታወሻ ታሪክ የለም |
| `src/components/CustomerReminderHistory.jsx:198` | [NEVER-REVIEWED] | `inline-ternary` | Other | Error: | ስህተት፦ |
| `src/components/CustomerReminderHistory.jsx:238` | [NEVER-REVIEWED] | `inline-ternary` | Other | Send reminder | ማስታወሻ ላክ |
| `src/components/CustomerTelegramConnectSheet.jsx:108` | [NEVER-REVIEWED] | `inline-ternary` | Other | Telegram connected | ቴሌግራም ተገናኝቷል |
| `src/components/CustomerTelegramConnectSheet.jsx:147` | [NEVER-REVIEWED] | `inline-ternary` | Other | Could not copy | መቅዳት አልተሳካም |
| `src/components/CustomerTelegramConnectSheet.jsx:166` | [NEVER-REVIEWED] | `inline-ternary` | Other | Could not generate code | ኮድ ማመንጨት አልተሳካም |
| `src/components/CustomerTelegramConnectSheet.jsx:188` | [VERIFIED] | `inline-ternary` | Other | Close | ዝጋ |
| `src/components/CustomerTelegramConnectSheet.jsx:196` | [VERIFIED] | `inline-ternary` | Other | Customer | ደንበኛ |
| `src/components/CustomerTelegramConnectSheet.jsx:204` | [NEVER-REVIEWED] | `inline-ternary` | Other | No link token for this customer | መረጃ የለም |
| `src/components/CustomerTelegramConnectSheet.jsx:221` | [NEVER-REVIEWED] | `inline-ternary` | Other | Code expires in 15 minutes | ኮዱ በ15 ደቂቃ ውስጥ ያበቃል |
| `src/components/CustomerTelegramConnectSheet.jsx:229` | [NEVER-REVIEWED] | `inline-ternary` | Other | Generate new code | ሌላ ኮድ |
| `src/components/CustomerTelegramConnectSheet.jsx:239` | [NEVER-REVIEWED] | `inline-ternary` | Other | Use QR instead | ወደ QR ተመለስ |
| `src/components/CustomerTelegramConnectSheet.jsx:260` | [NEVER-REVIEWED] | `inline-ternary` | Other | Linking... | በራስ ይታያል... |
| `src/components/CustomerTelegramConnectSheet.jsx:262` | [NEVER-REVIEWED] | `inline-ternary` | Other | ✓ Linked | ✓ ተገናኝቷል |
| `src/components/CustomerTelegramConnectSheet.jsx:263` | [NEVER-REVIEWED] | `inline-ternary` | Other | Open in Telegram | ቴሌግራም ይክፈቱ |
| `src/components/CustomerTelegramConnectSheet.jsx:273` | [NEVER-REVIEWED] | `inline-ternary` | Other | Copied! | ተቀድቷል! |
| `src/components/CustomerTelegramConnectSheet.jsx:274` | [NEVER-REVIEWED] | `inline-ternary` | Other | Copy link | አገናኝ ቅዳ |
| `src/components/CustomerTelegramConnectSheet.jsx:283` | [NEVER-REVIEWED] | `inline-ternary` | Other | 🔢 Use a code instead | 🎲 በኮድ አገናኝ |
| `src/components/CustomerTransactionSheet.jsx:196` | [NEVER-REVIEWED] | `inline-ternary` | Customers | − Payment | − ክፍያ |
| `src/components/CustomerTransactionSheet.jsx:197` | [NEVER-REVIEWED] | `inline-ternary` | Customers | + Credit | + ዱቤ |
| `src/components/CustomerTransactionSheet.jsx:199` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Update | አስተካክል |
| `src/components/CustomerTransactionSheet.jsx:201` | [VERIFIED] | `inline-ternary` | Customers | Save Payment | ክፍያ አስቀምጥ |
| `src/components/CustomerTransactionSheet.jsx:202` | [VERIFIED] | `inline-ternary` | Customers | Save Credit | ዱቤ አስቀምጥ |
| `src/components/CustomerTransactionSheet.jsx:316` | [VERIFIED] | `inline-ternary` | Customers | Back | ተመለስ |
| `src/components/CustomerTransactionSheet.jsx:417` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Payment Method | የክፍያ ዘዴ |
| `src/components/CustomerTransactionSheet.jsx:521` | [NEVER-REVIEWED] | `inline-ternary` | Customers | photos | ፎቶዎች |
| `src/components/CustomerTransactionSheet.jsx:572` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Quick items: | ፈጣን ዕቃዎች: |
| `src/components/CustomerTransactionSheet.jsx:607` | [NEVER-REVIEWED] | `inline-ternary` | Customers | 🧺 ${validLineItems.length} items | 🧺 ${validLineItems.length} ዕቃዎች |
| `src/components/CustomerTransactionSheet.jsx:608` | [NEVER-REVIEWED] | `inline-ternary` | Customers | 🧺 Break down into items | 🧺 ብዙ ዕቃዎች ይከፋፍሉ |
| `src/components/CustomerTransactionSheet.jsx:620` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Tap saved item to add | ለማከል ይጫኑ |
| `src/components/CustomerTransactionSheet.jsx:658` | [NEVER-REVIEWED] | `inline-ternary` | Customers | item ${idx + 1} | ዕቃ ${idx + 1} |
| `src/components/CustomerTransactionSheet.jsx:676` | [VERIFIED] | `inline-ternary` | Customers | Remove | አስወግድ |
| `src/components/CustomerTransactionSheet.jsx:699` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Add first item | የመጀመሪያ ዕቃ ጨምር |
| `src/components/CustomerTransactionSheet.jsx:700` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Add another item | ሌላ ዕቃ ጨምር |
| `src/components/CustomerTransactionSheet.jsx:707` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Items total | የዕቃዎች ድምር |
| `src/components/CustomerTransactionSheet.jsx:721` | [VERIFIED] | `inline-ternary` | Customers | Items exceed | በላይ |
| `src/components/CustomerTransactionSheet.jsx:721` | [VERIFIED] | `inline-ternary` | Customers | Unaccounted | ቀሪ |
| `src/components/CustomerTransactionSheet.jsx:736` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Use items sum as total | መጠን ከድምር ጋር ይሞላ |
| `src/components/CustomerTransactionSheet.jsx:783` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Pick | ምረጥ |
| `src/components/CustomerTransactionSheet.jsx:834` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Overpayment | የጨረ ክፍያ |
| `src/components/CustomerTransactionSheet.jsx:854` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Payment amount | የክፍያ መጠን |
| `src/components/CustomerTransactionSheet.jsx:862` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Current balance | የተከፈለ ድምር |
| `src/components/CustomerTransactionSheet.jsx:870` | [VERIFIED] | `inline-ternary` | Customers | Excess | ትርፍ |
| `src/components/CustomerTransactionSheet.jsx:885` | [VERIFIED] | `inline-ternary` | Customers | Cancel | ሰርዝ |
| `src/components/CustomerTransactionSheet.jsx:893` | [NEVER-REVIEWED] | `inline-ternary` | Customers | Continue | ቀጥል |
| `src/components/EditTransactionSheet.jsx:437` | [NEVER-REVIEWED] | `inline-ternary` | Other | photos | ፎቶዎች |
| `src/components/EditTransactionSheet.jsx:522` | [NEVER-REVIEWED] | `inline-ternary` | Other | DISCOUNT APPLIED | ቅናሽ ተደርጓል |
| `src/components/EditTransactionSheet.jsx:624` | [VERIFIED] | `inline-ternary` | Other | Partial payment | ከፊል ክፍያ |
| `src/components/EditTransactionSheet.jsx:628` | [NEVER-REVIEWED] | `inline-ternary` | Other | Remaining Dubie | ቀሪ ዱቤ |
| `src/components/EditTransactionSheet.jsx:635` | [VERIFIED] | `inline-ternary` | Other | Amount received | የተቀበሉት መጠን |
| `src/components/EditTransactionSheet.jsx:654` | [NEVER-REVIEWED] | `inline-ternary` | Other | Received is the full amount — this is not a partial. | ሙሉ ክፍያ ነው — ከፊል አይደለም |
| `src/components/EditTransactionSheet.jsx:659` | [NEVER-REVIEWED] | `inline-ternary` | Other | cash | ጥሬ |
| `src/components/EditTransactionSheet.jsx:659` | [VERIFIED] | `inline-ternary` | Other | via | በ |
| `src/components/EditTransactionSheet.jsx:666` | [NEVER-REVIEWED] | `inline-ternary` | Other | Received via | የተቀበሉት ክፍያ ዘዴ |
| `src/components/HandoverStatus.jsx:63` | [NEVER-REVIEWED] | `t-helper` | Other | Waiting | ተጠብቋል |
| `src/components/HandoverStatus.jsx:64` | [NEVER-REVIEWED] | `t-helper` | Other | Submitted | አሳልፏል |
| `src/components/HandoverStatus.jsx:65` | [NEVER-REVIEWED] | `t-helper` | Other | Disputed | ክርክር |
| `src/components/HandoverStatus.jsx:66` | [NEVER-REVIEWED] | `t-helper` | Other | Confirmed | ተረጋግጧል |
| `src/components/HeroStatus.jsx:24` | [NEVER-REVIEWED] | `inline-ternary` | Other | ✅ Close this day | ✅ ዝጋ |
| `src/components/HistoryView.jsx:335` | [VERIFIED] | `inline-ternary` | Other | View transaction photo | የግብይት ፎቶ ይመልከቱ |
| `src/components/HistoryView.jsx:396` | [VERIFIED] | `inline-ternary` | Other | Excess | በላይ |
| `src/components/HistoryView.jsx:396` | [VERIFIED] | `inline-ternary` | Other | Unaccounted | ቀሪ |
| `src/components/HistoryView.jsx:441` | [NEVER-REVIEWED] | `inline-ternary` | Other | current | አሁን |
| `src/components/HistoryView.jsx:497` | [NEVER-REVIEWED] | `inline-ternary` | Other | Load more months | ተጨማሪ ወራት አሳይ |
| `src/components/HistoryView.jsx:621` | [NEVER-REVIEWED] | `inline-ternary` | Other | Load more weeks | ተጨማሪ ሳምንታት አሳይ |
| `src/components/InlineDatePicker.jsx:205` | [NEVER-REVIEWED] | `inline-ternary` | Other | Pick a date | የቀን ምረጫ |
| `src/components/InlineDatePicker.jsx:248` | [VERIFIED] | `inline-ternary` | Other | Today | ዛሬ |
| `src/components/InlineDatePicker.jsx:258` | [NEVER-REVIEWED] | `inline-ternary` | Other | Tomorrow | ነገ |
| `src/components/InlineDatePicker.jsx:281` | [NEVER-REVIEWED] | `inline-ternary` | Other | Previous month | ያለፈ ወር |
| `src/components/InlineDatePicker.jsx:297` | [NEVER-REVIEWED] | `inline-ternary` | Other | Next month | ቀጣይ ወር |
| `src/components/InlineDatePicker.jsx:372` | [NEVER-REVIEWED] | `inline-ternary` | Other | Cancel | ተው |
| `src/components/InlineDatePicker.jsx:381` | [NEVER-REVIEWED] | `inline-ternary` | Other | Confirm | አረጋግጥ |
| `src/components/InlineDatePicker.jsx:444` | [VERIFIED] | `inline-ternary` | Other | Today | ዛሬ |
| `src/components/MembersPanel.jsx:41` | [NEVER-REVIEWED] | `inline-ternary` | Other | Member added ✓ | ተጨምሯል ✓ |
| `src/components/MembersPanel.jsx:42` | [NEVER-REVIEWED] | `inline-ternary` | Other | Already on the list | አስቀድሞ አለ |
| `src/components/MembersPanel.jsx:48` | [NEVER-REVIEWED] | `inline-ternary` | Other | Error: | ስህተት፡ |
| `src/components/MembersPanel.jsx:55` | [NEVER-REVIEWED] | `inline-ternary` | Other | Remove ${ph} from platform admins? | ${ph} ይወገድ? |
| `src/components/MembersPanel.jsx:68` | [NEVER-REVIEWED] | `inline-ternary` | Other | Add team member | አዲስ አባል ጨምር |
| `src/components/MembersPanel.jsx:71` | [NEVER-REVIEWED] | `inline-ternary` | Other | Ethiopian mobile 09... / +2519... OR email (Google sign-in) | የኢትዮጵያ ስልክ ቁጥር (09... ወይም +2519...) ወይም ኢሜይል |
| `src/components/MembersPanel.jsx:92` | [VERIFIED] | `inline-ternary` | Other | Note (optional) | ማስታወሻ (አማራጭ) |
| `src/components/MembersPanel.jsx:102` | [NEVER-REVIEWED] | `inline-ternary` | Other | Add member | ጨምር |
| `src/components/MembersPanel.jsx:114` | [NEVER-REVIEWED] | `inline-ternary` | Other | Team members | የቡድን አባላት |
| `src/components/MembersPanel.jsx:123` | [NEVER-REVIEWED] | `inline-ternary` | Other | No members yet | አባላት የሉም ገና |
| `src/components/MembersPanel.jsx:132` | [NEVER-REVIEWED] | `inline-ternary` | Other | added | ተጨምራል |
| `src/components/MembersPanel.jsx:140` | [VERIFIED] | `inline-ternary` | Other | Remove | አስወግድ |
| `src/components/MoneyFlowBar.jsx:27` | [NEVER-REVIEWED] | `inline-ternary` | Other | Cash | ጥሬ |
| `src/components/MoneyFlowBar.jsx:28` | [NEVER-REVIEWED] | `inline-ternary` | Other | Digital | ዲጂታል |
| `src/components/MoneyFlowBar.jsx:29` | [VERIFIED] | `inline-ternary` | Other | Owed | ዱቤ |
| `src/components/NotificationPanel.jsx:23` | [NEVER-REVIEWED] | `inline-ternary` | Other | Just now | አሁን |
| `src/components/NotificationPanel.jsx:24` | [NEVER-REVIEWED] | `inline-ternary` | Other | ${mins}m ago | ከ ${mins} ደቂቃ በፊት |
| `src/components/NotificationPanel.jsx:26` | [NEVER-REVIEWED] | `inline-ternary` | Other | ${hours}h ago | ከ ${hours} ሰዓት በፊት |
| `src/components/NotificationPanel.jsx:28` | [NEVER-REVIEWED] | `inline-ternary` | Other | ${days}d ago | ከ ${days} ቀን በፊት |
| `src/components/NotificationPanel.jsx:172` | [VERIFIED] | `inline-ternary` | Other | Today | ዛሬ |
| `src/components/NotificationPanel.jsx:174` | [NEVER-REVIEWED] | `inline-ternary` | Other | Yesterday | ከትናንት |
| `src/components/NotificationPanel.jsx:202` | [NEVER-REVIEWED] | `inline-ternary` | Other | Notifications | ማስጠንቂቾች |
| `src/components/NotificationPanel.jsx:206` | [NEVER-REVIEWED] | `inline-ternary` | Other | unread | አዲስ |
| `src/components/NotificationPanel.jsx:217` | [NEVER-REVIEWED] | `inline-ternary` | Other | Mark all read | ሁሉንም አንብብ |
| `src/components/NotificationPanel.jsx:222` | [VERIFIED] | `inline-ternary` | Other | Close | ዝጋ |
| `src/components/NotificationPanel.jsx:237` | [NEVER-REVIEWED] | `inline-ternary` | Other | Get instant alerts | የተሳሰሩ ማስጠንቂቾችን ያግኙ |
| `src/components/NotificationPanel.jsx:250` | [NEVER-REVIEWED] | `inline-ternary` | Other | Enable | አብራ |
| `src/components/NotificationPanel.jsx:257` | [NEVER-REVIEWED] | `inline-ternary` | Other | No thanks | አይፈልግም |
| `src/components/NotificationPanel.jsx:274` | [NEVER-REVIEWED] | `inline-ternary` | Other | No notifications yet | ማስጠንቂቾች የሉዎትም |
| `src/components/OfflineStatusStrip.jsx:25` | [NEVER-REVIEWED] | `inline-ternary` | App shell | Syncing… | በማመሳሰል ላይ… |
| `src/components/OfflineStatusStrip.jsx:28` | [VERIFIED] | `inline-ternary` | App shell | Pending sync | ወደ ደመና እየጠበቀ |
| `src/components/OfflineStatusStrip.jsx:29` | [VERIFIED] | `inline-ternary` | App shell | record | ሪከርድ |
| `src/components/OfflineStatusStrip.jsx:32` | [VERIFIED] | `inline-ternary` | App shell | Sync failed | ማመሳሰል አልተሳካም |
| `src/components/OfflineStatusStrip.jsx:40` | [VERIFIED] | `inline-ternary` | App shell | Offline | ኔትወርክ የለም |
| `src/components/OfflineStatusStrip.jsx:41` | [VERIFIED] | `inline-ternary` | App shell | saves on this phone | በዚህ ስልክ ይቀመጣል |
| `src/components/OfflineStatusStrip.jsx:44` | [VERIFIED] | `inline-ternary` | App shell | Telegram waiting | ቴሌግራም ይጠብቃል |
| `src/components/OfflineStatusStrip.jsx:60` | [VERIFIED] | `inline-ternary` | App shell | Retry | እንደገና |
| `src/components/OfflineStatusStrip.jsx:66` | [VERIFIED] | `inline-ternary` | App shell | Update ready | አዲስ ስሪት ዝግጁ ነው |
| `src/components/OfflineStatusStrip.jsx:67` | [VERIFIED] | `inline-ternary` | App shell | tap to refresh | ለማደስ ይጫኑ |
| `src/components/OfflineStatusStrip.jsx:75` | [VERIFIED] | `inline-ternary` | App shell | Update | አድስ |
| `src/components/OfflineStatusStrip.jsx:80` | [VERIFIED] | `inline-ternary` | App shell | Offline ready | ከመስመር ውጭ ዝግጁ |
| `src/components/OfflineStatusStrip.jsx:81` | [VERIFIED] | `inline-ternary` | App shell | works without internet | ያለ ኢንተርኔት ይሰራል |
| `src/components/OfflineStatusStrip.jsx:94` | [VERIFIED] | `inline-ternary` | App shell | Sync conflict | ሁከት ተፈጠረ |
| `src/components/OwnerActivityDashboard.jsx:14` | [NEVER-REVIEWED] | `locale-object` | Admin | Recorded | ተመዝግቧል |
| `src/components/OwnerActivityDashboard.jsx:15` | [NEVER-REVIEWED] | `locale-object` | Admin | Updated | ተሻሽሏል |
| `src/components/OwnerActivityDashboard.jsx:16` | [NEVER-REVIEWED] | `locale-object` | Admin | Deleted | ጥሷል |
| `src/components/OwnerActivityDashboard.jsx:17` | [NEVER-REVIEWED] | `locale-object` | Admin | Blocked attempt | የጣሰ ሙከራ |
| `src/components/OwnerActivityDashboard.jsx:29` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Yesterday | ትላንትና |
| `src/components/OwnerActivityDashboard.jsx:37` | [VERIFIED] | `inline-ternary` | Admin | Today | ዛሬ |
| `src/components/OwnerActivityDashboard.jsx:39` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Yesterday | ትላንትና |
| `src/components/OwnerActivityDashboard.jsx:65` | [NEVER-REVIEWED] | `inline-ternary` | Admin | sale/expense | ሽያጭ/ወጪ |
| `src/components/OwnerActivityDashboard.jsx:66` | [VERIFIED] | `inline-ternary` | Admin | customer | ደንበኛ |
| `src/components/OwnerActivityDashboard.jsx:67` | [NEVER-REVIEWED] | `inline-ternary` | Admin | customer ledger | የደንበኛ ሂሳብ |
| `src/components/OwnerActivityDashboard.jsx:68` | [VERIFIED] | `inline-ternary` | Admin | supplier | አቅራቢ |
| `src/components/OwnerActivityDashboard.jsx:69` | [NEVER-REVIEWED] | `inline-ternary` | Admin | supplier ledger | የአቅራቢ ሂሳብ |
| `src/components/OwnerActivityDashboard.jsx:70` | [NEVER-REVIEWED] | `inline-ternary` | Admin | staff | ሰራተኛ |
| `src/components/OwnerActivityDashboard.jsx:91` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Conflicts | የሁከት ሪኮርዶች |
| `src/components/OwnerActivityDashboard.jsx:103` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Dismiss | አጽዳ |
| `src/components/OwnerActivityDashboard.jsx:238` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Today's activity | የዛሬ ሪኮርዶች |
| `src/components/OwnerActivityDashboard.jsx:244` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No activity recorded yet today | ምንም እንቅስቃሴ አልተመዘገበም |
| `src/components/OwnerActivityDashboard.jsx:258` | [NEVER-REVIEWED] | `inline-ternary` | Admin | records | ሪኮርዶች |
| `src/components/OwnerActivityDashboard.jsx:271` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Performance Metrics | የአፈፃፀሚ ሪኮርዶች |
| `src/components/OwnerActivityDashboard.jsx:274` | [VERIFIED] | `inline-ternary` | Admin | Total | ጠቅላላ |
| `src/components/OwnerActivityDashboard.jsx:279` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No performance data yet | ምንም እንቅስቃሴ አልተመዘገበም |
| `src/components/OwnerActivityDashboard.jsx:292` | [NEVER-REVIEWED] | `inline-ternary` | Admin | credits | ብር ክፍያ |
| `src/components/OwnerActivityDashboard.jsx:292` | [VERIFIED] | `inline-ternary` | Admin | payments | ክፍያ |
| `src/components/OwnerActivityDashboard.jsx:292` | [VERIFIED] | `inline-ternary` | Admin | sales | ሽያጭ |
| `src/components/OwnerActivityDashboard.jsx:319` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Blocked Actions | የታገዱ ሙከራዎች |
| `src/components/OwnerActivityDashboard.jsx:331` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No blocked actions | ምንም የታገደ ሙከራ የለም |
| `src/components/OwnerActivityDashboard.jsx:342` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Device | ዘዴ |
| `src/components/OwnerActivityDashboard.jsx:342` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Staff | ሰራተኛ |
| `src/components/OwnerActivityDashboard.jsx:348` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Attempted: | ጣሰ ሙከራ: |
| `src/components/OwnerActivityDashboard.jsx:365` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Filters | ማጣሪያዎች |
| `src/components/OwnerActivityDashboard.jsx:370` | [NEVER-REVIEWED] | `inline-ternary` | Admin | All staff | ሁሉም ሰራተኞች |
| `src/components/OwnerActivityDashboard.jsx:374` | [VERIFIED] | `inline-ternary` | Admin | Today | ዛሬ |
| `src/components/OwnerActivityDashboard.jsx:375` | [NEVER-REVIEWED] | `inline-ternary` | Admin | All | ሁሉም |
| `src/components/OwnerActivityDashboard.jsx:378` | [NEVER-REVIEWED] | `inline-ternary` | Admin | All | ሁሉም |
| `src/components/OwnerActivityDashboard.jsx:379` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Created | መውጫ |
| `src/components/OwnerActivityDashboard.jsx:380` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Updated | ማሻሻል |
| `src/components/OwnerActivityDashboard.jsx:381` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Deleted | መሰረዝ |
| `src/components/OwnerActivityDashboard.jsx:390` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Recent activity | የቅርብ እንቅስቃሴዎች |
| `src/components/OwnerActivityDashboard.jsx:395` | [NEVER-REVIEWED] | `inline-ternary` | Admin | No matching activity | ምንም እንቅስቃሴ አልተገኘም |
| `src/components/OwnerActivityDashboard.jsx:406` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Staff | ሰራተኛ |
| `src/components/OwnerActivityDashboard.jsx:407` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Owner | ባለቤት |
| `src/components/PayPage.jsx:252` | [NEVER-REVIEWED] | `inline-ternary` | Auth & onboarding | Loading payment details… | የክፍያ መረጃ በመጫን ላይ… |
| `src/components/PeriodInsights.jsx:103` | [NEVER-REVIEWED] | `inline-ternary` | Other | TOP SELLERS | ብዙ የተሸጡ |
| `src/components/PhotoAttachment.jsx:11` | [NEVER-REVIEWED] | `inline-ternary` | Other | View photo | ፎቶ ይመልከቱ |
| `src/components/PhotoAttachment.jsx:12` | [VERIFIED] | `inline-ternary` | Other | Close | ዝጋ |
| `src/components/PhotoAttachment.jsx:145` | [NEVER-REVIEWED] | `inline-ternary` | Other | Previous photo | ያለፈው ፎቶ |
| `src/components/PhotoAttachment.jsx:169` | [NEVER-REVIEWED] | `inline-ternary` | Other | Next photo | ቀጣዩ ፎቶ |
| `src/components/ProfitCard.jsx:76` | [NEVER-REVIEWED] | `inline-ternary` | Other | TODAY · BALANCE | ዛሬ · ቀሪ |
| `src/components/ProfitCard.jsx:89` | [NEVER-REVIEWED] | `inline-ternary` | Other | Toggle privacy | ቁጥሮችን ደብቅ/አሳይ |
| `src/components/ProfitCard.jsx:97` | [NEVER-REVIEWED] | `inline-ternary` | Other | Show details | ዝርዝር አሳይ |
| `src/components/ProfitCard.jsx:121` | [NEVER-REVIEWED] | `inline-ternary` | Other | TODAY · BALANCE | ዛሬ · ቀሪ |
| `src/components/ProfitCard.jsx:128` | [NEVER-REVIEWED] | `inline-ternary` | Other | Toggle privacy | ቁጥሮችን ደብቅ/አሳይ |
| `src/components/ProfitCard.jsx:144` | [NEVER-REVIEWED] | `inline-ternary` | Other | Reveal | አሳይ |
| `src/components/ProfitCard.jsx:150` | [NEVER-REVIEWED] | `inline-ternary` | Other | Collapse | አጥራ |
| `src/components/ProfitCard.jsx:181` | [NEVER-REVIEWED] | `inline-ternary` | Other | vs yesterday | ካለፈው ቀን |
| `src/components/ProfitCard.jsx:188` | [VERIFIED] | `inline-ternary` | Other | Sales | ሽያጭ |
| `src/components/ProfitCard.jsx:191` | [VERIFIED] | `inline-ternary` | Other | Spent | ወጪ |
| `src/components/PwaInstallPanel.jsx:133` | [NEVER-REVIEWED] | `inline-ternary` | App shell | Gebya is installed on this device | ገበያ በስልክዎ ላይ ተጭኗል |
| `src/components/ReminderSheet.jsx:130` | [NEVER-REVIEWED] | `inline-ternary` | Other | Send reminder | ማስታወሻ ላክ |
| `src/components/ReminderSheet.jsx:134` | [NEVER-REVIEWED] | `inline-ternary` | Other | last | መጨረሻ |
| `src/components/ReminderSheet.jsx:140` | [VERIFIED] | `inline-ternary` | Other | Close | ዝጋ |
| `src/components/ReminderSheet.jsx:160` | [NEVER-REVIEWED] | `inline-ternary` | Other | Outstanding | ቀሪ ዱቤ |
| `src/components/ReminderSheet.jsx:170` | [NEVER-REVIEWED] | `inline-ternary` | Other | Tone | አንደ ምን ያስታውሱ |
| `src/components/ReminderSheet.jsx:200` | [NEVER-REVIEWED] | `inline-ternary` | Other | Message | መልዕክት |
| `src/components/ReminderSheet.jsx:209` | [NEVER-REVIEWED] | `inline-ternary` | Other | Copied | ተቀዳ |
| `src/components/ReminderSheet.jsx:210` | [NEVER-REVIEWED] | `inline-ternary` | Other | Copy | ቅዳ |
| `src/components/ReminderSheet.jsx:235` | [NEVER-REVIEWED] | `inline-ternary` | Other | Send via | በምን ይላኩ |
| `src/components/ReminderSheet.jsx:325` | [NEVER-REVIEWED] | `inline-ternary` | Other | Sending… | እየተላከ… |
| `src/components/ReminderSheet.jsx:326` | [NEVER-REVIEWED] | `inline-ternary` | Other | Send reminder | ላክ |
| `src/components/report/SettlementSheet.jsx:168` | [NEVER-REVIEWED] | `t-helper` | Settlements | Failed to mark as disputed | አከራካሪ አድርጎ ምልክት ማድረግ አልተሳካም |
| `src/components/report/SettlementSheet.jsx:189` | [NEVER-REVIEWED] | `t-helper` | Settlements | Enter at least actual cash or transfer amount | እባክዎ ቢያንስ የጥሬ ገንዘብ ወይም የዝውውር መጠን ያስገቡ |
| `src/components/report/SettlementSheet.jsx:206` | [NEVER-REVIEWED] | `t-helper` | Settlements | Dispute resolved — owner accepted | ክርክር ተፈቷል — ባለቤት ተቀብሏል |
| `src/components/report/SettlementSheet.jsx:206` | [NEVER-REVIEWED] | `t-helper` | Settlements | Dispute resolved with adjustments | ክርክር በማስተካከል ተፈቷል |
| `src/components/report/SettlementSheet.jsx:207` | [NEVER-REVIEWED] | `t-helper` | Settlements | Owner accepted staff report | ባለቤት የሰራተኛ ሪፖርት ተቀብሏል |
| `src/components/report/SettlementSheet.jsx:207` | [NEVER-REVIEWED] | `t-helper` | Settlements | Owner reviewed with adjustments | ባለቤት በማስተካከል ተመልክቷል |
| `src/components/report/SettlementSheet.jsx:255` | [NEVER-REVIEWED] | `t-helper` | Settlements | Failed to save settlement | ማስተካከያ ማስቀመጥ አልተሳካም |
| `src/components/report/SettlementSheet.jsx:285` | [NEVER-REVIEWED] | `t-helper` | Settlements | Settle with | ከ |
| `src/components/report/SettlementSheet.jsx:286` | [NEVER-REVIEWED] | `t-helper` | Settlements | Settlement | ማስተካከያ |
| `src/components/report/SettlementSheet.jsx:289` | [NEVER-REVIEWED] | `t-helper` | Settlements | Start | መጀመሪያ |
| `src/components/report/SettlementSheet.jsx:306` | [NEVER-REVIEWED] | `t-helper` | Settlements | Disputed by owner | በባለቤት ተከራክሯል |
| `src/components/report/SettlementSheet.jsx:317` | [NEVER-REVIEWED] | `t-helper` | Settlements | The owner will review your settlement again to resolve this. | ባለቤቱ ይህንን ለመፍታት የእርስዎን ማስተካከያ እንደገና ይመለከታል። |
| `src/components/report/SettlementSheet.jsx:326` | [NEVER-REVIEWED] | `t-helper` | Settlements | Cash | ጥሬ |
| `src/components/report/SettlementSheet.jsx:327` | [NEVER-REVIEWED] | `t-helper` | Settlements | Transfer | ዝውውር |
| `src/components/report/SettlementSheet.jsx:328` | [VERIFIED] | `t-helper` | Settlements | Total | ጠቅላላ |
| `src/components/report/SettlementSheet.jsx:347` | [NEVER-REVIEWED] | `t-helper` | Settlements | Items sold | የተሸጡ ዕቃዎች |
| `src/components/report/SettlementSheet.jsx:349` | [VERIFIED] | `t-helper` | Settlements | qty | ብዛት |
| `src/components/report/SettlementSheet.jsx:349` | [NEVER-REVIEWED] | `t-helper` | Settlements | types | አይነት |
| `src/components/report/SettlementSheet.jsx:361` | [VERIFIED] | `t-helper` | Settlements | Item | ዕቃ |
| `src/components/report/SettlementSheet.jsx:362` | [NEVER-REVIEWED] | `t-helper` | Settlements | Qty × Price | ብዛት × ዋጋ |
| `src/components/report/SettlementSheet.jsx:363` | [VERIFIED] | `t-helper` | Settlements | Total | ድምር |
| `src/components/report/SettlementSheet.jsx:376` | [NEVER-REVIEWED] | `t-helper` | Settlements | + more items not shown | + ተጨማሪ ዕቃዎች አልታዩም |
| `src/components/report/SettlementSheet.jsx:382` | [NEVER-REVIEWED] | `t-helper` | Settlements | Itemized sales | ዝርዝር ሽያጭ |
| `src/components/report/SettlementSheet.jsx:383` | [NEVER-REVIEWED] | `t-helper` | Settlements | simple sale(s) without item details | ሽያጭ ያለ ዝርዝር |
| `src/components/report/SettlementSheet.jsx:386` | [NEVER-REVIEWED] | `t-helper` | Settlements | of | ከ |
| `src/components/report/SettlementSheet.jsx:386` | [NEVER-REVIEWED] | `t-helper` | Settlements | sales total | ከሽያጭ ድምር |
| `src/components/report/SettlementSheet.jsx:399` | [NEVER-REVIEWED] | `t-helper` | Settlements | Staff reported | ሰራተኛ ያስረከበው |
| `src/components/report/SettlementSheet.jsx:403` | [NEVER-REVIEWED] | `t-helper` | Settlements | Cash | ጥሬ |
| `src/components/report/SettlementSheet.jsx:407` | [NEVER-REVIEWED] | `t-helper` | Settlements | Transfer | ዝውውር |
| `src/components/report/SettlementSheet.jsx:413` | [NEVER-REVIEWED] | `t-helper` | Settlements | Total reported | ጠቅላላ ያስረከበው |
| `src/components/report/SettlementSheet.jsx:417` | [NEVER-REVIEWED] | `t-helper` | Settlements | vs Expected | ከሚጠበቀው ጋር |
| `src/components/report/SettlementSheet.jsx:423` | [NEVER-REVIEWED] | `t-helper` | Settlements | Matched | ተመጣጣኚ |
| `src/components/report/SettlementSheet.jsx:441` | [NEVER-REVIEWED] | `t-helper` | Settlements | Use staff amounts | የሰራተኛውን መጠን ተጠቀም |
| `src/components/report/SettlementSheet.jsx:452` | [NEVER-REVIEWED] | `t-helper` | Settlements | Difference found | አከራካሪ ማስተካከያ |
| `src/components/report/SettlementSheet.jsx:456` | [NEVER-REVIEWED] | `t-helper` | Settlements | Owner identified a discrepancy. Review and resolve. | ባለቤት ልዩነት አስተውሏል። መርምረው ይፍቱ። |
| `src/components/report/SettlementSheet.jsx:464` | [NEVER-REVIEWED] | `t-helper` | Settlements | Actual (counted) | ትክክለኛው |
| `src/components/report/SettlementSheet.jsx:464` | [NEVER-REVIEWED] | `t-helper` | Settlements | Owner confirmation | የባለቤት ማረጋገጫ |
| `src/components/report/SettlementSheet.jsx:468` | [NEVER-REVIEWED] | `t-helper` | Settlements | Cash in hand | በእጅ ጥሬ |
| `src/components/report/SettlementSheet.jsx:480` | [NEVER-REVIEWED] | `t-helper` | Settlements | Transfer | ዝውውር |
| `src/components/report/SettlementSheet.jsx:481` | [NEVER-REVIEWED] | `t-helper` | Settlements | opt | አማራጭ |
| `src/components/report/SettlementSheet.jsx:502` | [NEVER-REVIEWED] | `t-helper` | Settlements | Expected total | የሚጠበቅ ድምር |
| `src/components/report/SettlementSheet.jsx:507` | [NEVER-REVIEWED] | `t-helper` | Settlements | Expected cash | የሚጠበቅ ጥሬ |
| `src/components/report/SettlementSheet.jsx:513` | [NEVER-REVIEWED] | `t-helper` | Settlements | Expected transfer | የሚጠበቅ ዝውውር |
| `src/components/report/SettlementSheet.jsx:523` | [NEVER-REVIEWED] | `t-helper` | Settlements | Photo of handover | የማስረከቢያ ፎቶ |
| `src/components/report/SettlementSheet.jsx:524` | [NEVER-REVIEWED] | `t-helper` | Settlements | optional | አማራጭ |
| `src/components/report/SettlementSheet.jsx:533` | [NEVER-REVIEWED] | `t-helper` | Settlements | Add photo | ፎቶ ያንሱ |
| `src/components/report/SettlementSheet.jsx:543` | [NEVER-REVIEWED] | `t-helper` | Settlements | Handover proof | የማስረከቢያ ማረጋገጫ |
| `src/components/report/SettlementSheet.jsx:552` | [NEVER-REVIEWED] | `t-helper` | Settlements | Remove photo | ፎቶ አስወግድ |
| `src/components/report/SettlementSheet.jsx:577` | [NEVER-REVIEWED] | `t-helper` | Settlements | Variance | ልዩነት |
| `src/components/report/SettlementSheet.jsx:586` | [NEVER-REVIEWED] | `inline-ternary` | Settlements | Balanced | ተመጣጣኚ |
| `src/components/report/SettlementSheet.jsx:592` | [NEVER-REVIEWED] | `t-helper` | Settlements | Cash | ጥሬ |
| `src/components/report/SettlementSheet.jsx:593` | [NEVER-REVIEWED] | `t-helper` | Settlements | Transfer | ዝውውር |
| `src/components/report/SettlementSheet.jsx:602` | [NEVER-REVIEWED] | `t-helper` | Settlements | Adjustments | ማስተካከያ |
| `src/components/report/SettlementSheet.jsx:603` | [NEVER-REVIEWED] | `t-helper` | Settlements | owner only | የባለቤት |
| `src/components/report/SettlementSheet.jsx:616` | [VERIFIED] | `t-helper` | Settlements | Expense | ወጪ |
| `src/components/report/SettlementSheet.jsx:617` | [NEVER-REVIEWED] | `t-helper` | Settlements | Credit to owner | ለባለቤት ክሬዲት |
| `src/components/report/SettlementSheet.jsx:618` | [NEVER-REVIEWED] | `t-helper` | Settlements | Other | ሌላ |
| `src/components/report/SettlementSheet.jsx:618` | [VERIFIED] | `t-helper` | Settlements | Sale | ሽያጭ |
| `src/components/report/SettlementSheet.jsx:639` | [VERIFIED] | `t-helper` | Settlements | Expense | ወጪ |
| `src/components/report/SettlementSheet.jsx:640` | [NEVER-REVIEWED] | `t-helper` | Settlements | Credit to owner | ለባለቤት ክሬዲት |
| `src/components/report/SettlementSheet.jsx:641` | [VERIFIED] | `t-helper` | Settlements | Sale | ሽያጭ |
| `src/components/report/SettlementSheet.jsx:642` | [NEVER-REVIEWED] | `t-helper` | Settlements | Other | ሌላ |
| `src/components/report/SettlementSheet.jsx:645` | [VERIFIED] | `t-helper` | Settlements | Amount | መጠን |
| `src/components/report/SettlementSheet.jsx:649` | [VERIFIED] | `t-helper` | Settlements | Note | ማስታወሻ |
| `src/components/report/SettlementSheet.jsx:663` | [NEVER-REVIEWED] | `t-helper` | Settlements | Timeline | የእንቅስቃሴ ምዝግብ |
| `src/components/report/SettlementSheet.jsx:694` | [NEVER-REVIEWED] | `t-helper` | Settlements | Owner | ባለቤት |
| `src/components/report/SettlementSheet.jsx:694` | [NEVER-REVIEWED] | `t-helper` | Settlements | Staff | ሰራተኛ |
| `src/components/report/SettlementSheet.jsx:721` | [VERIFIED] | `t-helper` | Settlements | Notes (optional) | ማስታወሻ |
| `src/components/report/SettlementSheet.jsx:731` | [NEVER-REVIEWED] | `t-helper` | Settlements | Owner review note | የባለቤት ማስታወሻ |
| `src/components/report/SettlementSheet.jsx:734` | [NEVER-REVIEWED] | `t-helper` | Settlements | Any difference? Note it here | ልዩነት ካለ እዚህ ያስረዱ |
| `src/components/report/SettlementSheet.jsx:746` | [NEVER-REVIEWED] | `t-helper` | Settlements | Why are you flagging this? (required — the staff will see this) | ለምን እንደሚከራከሩ ይጻፉ (አስፈላጊ — ሰራተኛው ያያል) |
| `src/components/report/SettlementSheet.jsx:750` | [NEVER-REVIEWED] | `t-helper` | Settlements | e.g. Cash is 200 short | ለምሳሌ ጥሬ ገንዘብ በ200 አሳጥሯል |
| `src/components/report/SettlementSheet.jsx:757` | [NEVER-REVIEWED] | `t-helper` | Settlements | Cancel | ተዉ |
| `src/components/report/SettlementSheet.jsx:760` | [NEVER-REVIEWED] | `t-helper` | Settlements | Confirm dispute | አከራካሪ አድርግ |
| `src/components/report/SettlementSheet.jsx:760` | [NEVER-REVIEWED] | `t-helper` | Settlements | Saving... | በማስቀመጥ ላይ... |
| `src/components/report/SettlementSheet.jsx:777` | [VERIFIED] | `t-helper` | Settlements | Back | ተመለስ |
| `src/components/report/SettlementSheet.jsx:788` | [NEVER-REVIEWED] | `t-helper` | Settlements | Failed to re-open | እንደገና መክፈት አልተሳካም |
| `src/components/report/SettlementSheet.jsx:791` | [NEVER-REVIEWED] | `t-helper` | Settlements | Re-open | እንደገና ክፈት |
| `src/components/report/SettlementSheet.jsx:803` | [NEVER-REVIEWED] | `t-helper` | Settlements | Flag difference | አከራካሪ |
| `src/components/report/SettlementSheet.jsx:813` | [NEVER-REVIEWED] | `t-helper` | Settlements | Saving... | በማስቀመጥ ላይ... |
| `src/components/report/SettlementSheet.jsx:815` | [NEVER-REVIEWED] | `t-helper` | Settlements | Resolve & Finalize | ፍታ እና ጨርስ |
| `src/components/report/SettlementSheet.jsx:816` | [NEVER-REVIEWED] | `t-helper` | Settlements | Accept & Finalize | ተቀበል እና ጨርስ |
| `src/components/report/SettlementSheet.jsx:830` | [NEVER-REVIEWED] | `t-helper` | Settlements | Save Settlement | አስቀምጥ |
| `src/components/report/SettlementSheet.jsx:830` | [NEVER-REVIEWED] | `t-helper` | Settlements | Saving... | በማስቀመጥ ላይ... |
| `src/components/ReportView.jsx:145` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Owner | ባለቤት |
| `src/components/ReportView.jsx:405` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Closing recorded ✓ | ዝጋ ተመዝገቧል ✓ |
| `src/components/ReportView.jsx:459` | [VERIFIED] | `inline-ternary` | Reports & story | Today | ዛሬ |
| `src/components/ReportView.jsx:461` | [VERIFIED] | `inline-ternary` | Reports & story | This Week | ሳምንት |
| `src/components/ReportView.jsx:463` | [VERIFIED] | `inline-ternary` | Reports & story | This Month | ወር |
| `src/components/ReportView.jsx:464` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Custom Range | ብጁ ክልል |
| `src/components/ReportView.jsx:470` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | My shop | ሱቅ |
| `src/components/ReportView.jsx:511` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Notebook | ማስታወሻ ደብተር |
| `src/components/ReportView.jsx:514` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Your shop | ሱቅህ |
| `src/components/ReportView.jsx:520` | [VERIFIED] | `inline-ternary` | Reports & story | TODAY | ዛሬ |
| `src/components/ReportView.jsx:547` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Search notebook | ፈልግ |
| `src/components/ReportView.jsx:557` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Search notebook... (/) | ፈልግ... (/) |
| `src/components/ReportView.jsx:563` | [VERIFIED] | `inline-ternary` | Reports & story | Share report summary | አጋራ |
| `src/components/ReportView.jsx:573` | [VERIFIED] | `inline-ternary` | Reports & story | Share | አጋራ |
| `src/components/ReportView.jsx:599` | [VERIFIED] | `inline-ternary` | Reports & story | Today | ዛሬ |
| `src/components/ReportView.jsx:600` | [VERIFIED] | `inline-ternary` | Reports & story | Week | ሳምንት |
| `src/components/ReportView.jsx:601` | [VERIFIED] | `inline-ternary` | Reports & story | Month | ወር |
| `src/components/ReportView.jsx:602` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Custom | ብጁ |
| `src/components/ReportView.jsx:628` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Everyone | ሁሉም |
| `src/components/ReportView.jsx:629` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Owner | ባለቤት |
| `src/components/ReportView.jsx:660` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | MY DAY | የእኔ ቀን |
| `src/components/ReportView.jsx:668` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | From | ከ |
| `src/components/ReportView.jsx:675` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | To | ወደ |
| `src/components/ReportView.jsx:693` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Device not linked yet | መሣሪያዎ ገና አልተገናኘም |
| `src/components/ReportView.jsx:695` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Nothing recorded in this period | በዚህ ጊዜ ውስጥ ምንም እንቅስቃሴ የለም |
| `src/components/ReportView.jsx:696` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Welcome to your shop | ወደ ሱቅ ታሪክ እንኳን በደህና መጡ |
| `src/components/ReportView.jsx:715` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Record First Sale | የመጀመሪያ ሽያጭ መዝግብ |
| `src/components/ReportView.jsx:721` | [VERIFIED] | `inline-ternary` | Reports & story | Sale | ሽያጭ |
| `src/components/ReportView.jsx:738` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | MY DAY | የእኔ ቀን |
| `src/components/ReportView.jsx:739` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | MY DAY | የእኔ ቀን |
| `src/components/ReportView.jsx:753` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Ready to hand over? | ገንዘብ ለማስረከብ ዝግጁ ነዎት? |
| `src/components/ReportView.jsx:770` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Surrender | አሳልፍ |
| `src/components/ReportView.jsx:790` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | ENTRIES | እንቅስቃሴዎች |
| `src/components/ReportView.jsx:800` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | SHOP STATUS | የሱቅ ሁኔታ |
| `src/components/ReportView.jsx:815` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | TODAY'S BUSINESS | የዛሬ ንግድ |
| `src/components/ReportView.jsx:823` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | DO THIS NEXT | በመቀጠል ይህን አድርግ |
| `src/components/ReportView.jsx:844` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | STAFF HANDOVER | 🤝 የሰራተኛ ማስረከቢያ |
| `src/components/ReportView.jsx:858` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | WHAT I NOTICED | ያስተዋልኩት |
| `src/components/ReportView.jsx:869` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | TODAY'S STORY | የዛሬ ታሪክ |
| `src/components/ReportView.jsx:887` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | SUMMARY | ማጠቃለያ |
| `src/components/ReportView.jsx:914` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | BUSINESS SUMMARY | የንግድ ማጠቃለያ |
| `src/components/ReportView.jsx:924` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | TODAY'S ENTRIES | የዛሬ እንቅስቃሴ |
| `src/components/ReportView.jsx:925` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | ENTRIES | እንቅስቃሴዎች |
| `src/components/ReportView.jsx:943` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Loading... | በመጫን ላይ... |
| `src/components/ReportView.jsx:953` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Handover recorded ✓ | ማስረከቢያ ተመዝግቧል ✓ |
| `src/components/RunningTotalPill.jsx:35` | [VERIFIED] | `t-helper` | Other | Today | ዛሬ |
| `src/components/RunningTotalPill.jsx:45` | [NEVER-REVIEWED] | `t-helper` | Other | Credit sales not yet collected | ክፍያ ያልተከፈለ ዱቤ ሽያጭ |
| `src/components/RunningTotalPill.jsx:48` | [VERIFIED] | `t-helper` | Other | dubie | ዱቤ |
| `src/components/SearchSheet.jsx:8` | [NEVER-REVIEWED] | `locale-object` | Other | Where is Abebe's credit? | የአበበ ዱቤ የት አለ? |
| `src/components/SearchSheet.jsx:9` | [NEVER-REVIEWED] | `locale-object` | Other | Did I sell sugar yesterday? | ትናንት ስኳር ሸጥኩ? |
| `src/components/SearchSheet.jsx:10` | [NEVER-REVIEWED] | `locale-object` | Other | Show all Telebirr payments | ሁሉንም የቴሌብር ክፍያ አሳይ |
| `src/components/SearchSheet.jsx:11` | [NEVER-REVIEWED] | `locale-object` | Other | How much did I spend this week? | በዚህ ሳምንት ምን ያህል አወጣሁ? |
| `src/components/SearchSheet.jsx:12` | [NEVER-REVIEWED] | `locale-object` | Other | Who still hasn't paid? | ማን ገና አልከፈለም? |
| `src/components/SearchSheet.jsx:13` | [NEVER-REVIEWED] | `locale-object` | Other | Find last oil purchase | የመጨረሻውን የዘይት ግዢ ፈልግ |
| `src/components/SearchSheet.jsx:129` | [NEVER-REVIEWED] | `inline-ternary` | Other | All | ሁሉም |
| `src/components/SearchSheet.jsx:130` | [VERIFIED] | `inline-ternary` | Other | Sales | ሽያጭ |
| `src/components/SearchSheet.jsx:131` | [VERIFIED] | `inline-ternary` | Other | Expenses | ወጪ |
| `src/components/SearchSheet.jsx:132` | [VERIFIED] | `inline-ternary` | Other | Credit | ዱቤ |
| `src/components/SearchSheet.jsx:133` | [NEVER-REVIEWED] | `inline-ternary` | Other | Collections | መሰብሰብ |
| `src/components/SearchSheet.jsx:134` | [VERIFIED] | `inline-ternary` | Other | Customers | ደንበኛ |
| `src/components/SearchSheet.jsx:135` | [VERIFIED] | `inline-ternary` | Other | Items | እቃ |
| `src/components/SearchSheet.jsx:139` | [NEVER-REVIEWED] | `inline-ternary` | Other | Any time | በሙሉ ጊዜ |
| `src/components/SearchSheet.jsx:140` | [NEVER-REVIEWED] | `inline-ternary` | Other | This week | በዚህ ሳምንት |
| `src/components/SearchSheet.jsx:141` | [NEVER-REVIEWED] | `inline-ternary` | Other | This month | በዚህ ወር |
| `src/components/SearchSheet.jsx:183` | [NEVER-REVIEWED] | `inline-ternary` | Other | Ask your notebook... | ማስታወሻ ደብተርዎን ይጠይቁ... |
| `src/components/SearchSheet.jsx:202` | [VERIFIED] | `inline-ternary` | Other | Cancel | ዝጋ |
| `src/components/SearchSheet.jsx:209` | [NEVER-REVIEWED] | `inline-ternary` | Other | Try asking | ለምሳሌ |
| `src/components/SearchSheet.jsx:293` | [NEVER-REVIEWED] | `inline-ternary` | Other | found | ተገኝተዋል |
| `src/components/SearchSheet.jsx:301` | [NEVER-REVIEWED] | `inline-ternary` | Other | No results found | ምንም አልተገኘም |
| `src/components/SearchSheet.jsx:304` | [NEVER-REVIEWED] | `inline-ternary` | Other | Try a different search term | በሌላ ቃል ይሞክሩ |
| `src/components/settings/AdminPanel.jsx:42` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Platform Admin | ፕላትፎርም አስተዳዳሪ |
| `src/components/settings/AdminPanel.jsx:43` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Shop Admin | የሱቅ አስተዳዳሪ |
| `src/components/settings/AdminPanel.jsx:48` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Metrics | ሜትሪክስ |
| `src/components/settings/AdminPanel.jsx:53` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Analytics | ትንተና |
| `src/components/settings/AdminPanel.jsx:59` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Curation | ማስተካከያ ወረፍ |
| `src/components/settings/AdminPanel.jsx:65` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Activity | እንቅስቃሴ |
| `src/components/settings/AdminPanel.jsx:70` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Support | ድጋፍ |
| `src/components/settings/AdminPanel.jsx:90` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Open Command Center | የመሣሪያ ስርዓት ማዕከል ክፈት |
| `src/components/settings/AdminPanel.jsx:96` | [NEVER-REVIEWED] | `inline-ternary` | Admin | Share with your team: /admin | ለቡድኑ ተጋሩ፡ /admin |
| `src/components/settings/backup/DangerZoneSection.jsx:62` | [NEVER-REVIEWED] | `inline-ternary` | Settings | ✓ Restored — reloading… | ✓ መልሶ ተመለሰ — በመጫን ላይ… |
| `src/components/settings/backup/DangerZoneSection.jsx:86` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Restore from backup file | ከምትኬ ፋይል መልሰው ይጫኑ |
| `src/components/settings/backup/DangerZoneSection.jsx:88` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Replaces all data · two-step confirm | ሁሉንም መረጃ ይተካል · ሁለት ጊዜ ማረጋገጫ ያስፈልጋል |
| `src/components/settings/backup/DangerZoneSection.jsx:104` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Start over on this phone | መልሰው ጀምር |
| `src/components/settings/backup/DangerZoneSection.jsx:118` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Start over on this phone? | በዚህ ስልክ መልሰው ይጀምሩ? |
| `src/components/settings/backup/DangerZoneSection.jsx:122` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Continue → | ቀጥል → |
| `src/components/settings/backup/DangerZoneSection.jsx:131` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Are you sure? | እርግጠኛ ነዎት? |
| `src/components/settings/backup/DangerZoneSection.jsx:135` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Yes, delete everything | አዎ፣ አሁን ሰርዝ |
| `src/components/settings/backup/DangerZoneSection.jsx:136` | [NEVER-REVIEWED] | `inline-ternary` | Settings | No, keep my data | አይ፣ ይተወው |
| `src/components/settings/backup/DangerZoneSection.jsx:148` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Restore from backup? | ምትኬ ይመለስ? |
| `src/components/settings/backup/DangerZoneSection.jsx:160` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Continue → | ቀጥል → |
| `src/components/settings/backup/DangerZoneSection.jsx:169` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Are you sure? | እርግጠኛ ነዎት? |
| `src/components/settings/backup/DangerZoneSection.jsx:170` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Tip: download a backup of current data first. | ከመመለስ በፊት የአሁኑን መረጃ ምትኬ ይውሰዱ። |
| `src/components/settings/backup/DangerZoneSection.jsx:171` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Yes, restore now | አዎ፣ መልሰው ጫን |
| `src/components/settings/backup/DangerZoneSection.jsx:172` | [NEVER-REVIEWED] | `inline-ternary` | Settings | No, keep current data | አይ፣ ይተወው |
| `src/components/settings/BackupDataPanel.jsx:26` | [VERIFIED] | `inline-ternary` | Settings | customers in dubie | ደንበኞች |
| `src/components/settings/BackupDataPanel.jsx:26` | [NEVER-REVIEWED] | `inline-ternary` | Settings | entries | መዝገብ |
| `src/components/settings/BackupDataPanel.jsx:41` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Export CSV (for accountant) | CSV አውጣ (ለሂሳብ ቤት) |
| `src/components/settings/BackupDataPanel.jsx:43` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Flat spreadsheet · no photos | ጠፍጣፋ ስፕሬድሺት · ፎቶ የለም |
| `src/components/settings/BackupDataPanel.jsx:55` | [NEVER-REVIEWED] | `inline-ternary` | Settings | ✓ Backup completed | ✓ መደቃቀፋ ተሳክቷል |
| `src/components/settings/BackupDataPanel.jsx:57` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Backup failed | መደቃቀፋ አልተሳከም |
| `src/components/settings/BackupDataPanel.jsx:60` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Backup failed | መደቃቀፋ አልተሳከም |
| `src/components/settings/BackupDataPanel.jsx:72` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Back up to cloud | ወደ ደረጃ መደቃቀፍ |
| `src/components/settings/BackupDataPanel.jsx:73` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Requires sign-in · encrypted in transit | የሚታወቀውን ቴሌግራምና ወይም ኢሜይል ያስፈልጋል |
| `src/components/settings/CatalogPanel.jsx:67` | [NEVER-REVIEWED] | `inline-ternary` | Settings | 📦 Item | 📦 ዕቃ |
| `src/components/settings/CatalogPanel.jsx:68` | [NEVER-REVIEWED] | `inline-ternary` | Settings | 🛠 Service | 🛠 አገልግሎት |
| `src/components/settings/CatalogPanel.jsx:76` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Name · e.g. Sugar | ስም · ለምሳሌ ስኳር |
| `src/components/settings/CatalogPanel.jsx:83` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Sale price | የሽያጭ ዋጋ |
| `src/components/settings/CatalogPanel.jsx:97` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Cost (optional) | መግዣ ዋጋ (አማራጭ) |
| `src/components/settings/CatalogPanel.jsx:104` | [NEVER-REVIEWED] | `inline-ternary` | Settings | for profit | ለትርፍ ስሌት |
| `src/components/settings/CatalogPanel.jsx:118` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Cancel | ይቅር |
| `src/components/settings/CatalogPanel.jsx:129` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Update | አስተካክል |
| `src/components/settings/CatalogPanel.jsx:130` | [NEVER-REVIEWED] | `inline-ternary` | Settings | + Save | + አስቀምጥ |
| `src/components/settings/CatalogPanel.jsx:137` | [NEVER-REVIEWED] | `inline-ternary` | Settings | No saved items yet. | ገና ምንም ዕቃ አልተቀመጠም። |
| `src/components/settings/CatalogPanel.jsx:147` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Service | አገልግሎት |
| `src/components/settings/CatalogPanel.jsx:148` | [VERIFIED] | `inline-ternary` | Settings | Item | ዕቃ |
| `src/components/settings/CatalogPanel.jsx:152` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Archived | ተደብቋል |
| `src/components/settings/CatalogPanel.jsx:157` | [VERIFIED] | `inline-ternary` | Settings | Sale | ሽያጭ |
| `src/components/settings/CatalogPanel.jsx:159` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Cost | መግዣ |
| `src/components/settings/CatalogPanel.jsx:177` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Edit | አስተካክል |
| `src/components/settings/CatalogPanel.jsx:186` | [VERIFIED] | `inline-ternary` | Settings | Restore | መልስ |
| `src/components/settings/CatalogPanel.jsx:187` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Archive | ደብቅ |
| `src/components/settings/DubieRulesPanel.jsx:33` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Dubie overdue threshold (days) | ዱቤ ጊዜ ማብቂያ (ቀናት) |
| `src/components/settings/DubieRulesPanel.jsx:47` | [VERIFIED] | `inline-ternary` | Settings | days | ቀን |
| `src/components/settings/DubieRulesPanel.jsx:47` | [NEVER-REVIEWED] | `inline-ternary` | Settings | None | ምንም |
| `src/components/settings/DubieRulesPanel.jsx:58` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Save | አስቀምጥ |
| `src/components/settings/ExportPanel.jsx:28` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Downloading... | በማውረድ ላይ... |
| `src/components/settings/ExportPanel.jsx:28` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Export to CSV | ወደ CSV ያውርዱ |
| `src/components/settings/grouped/AboutPanel.jsx:43` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Gebya · Business Notebook | Gebya · የንግድ ማስታወሻ |
| `src/components/settings/grouped/AboutPanel.jsx:46` | [NEVER-REVIEWED] | `inline-ternary` | Settings | All data stays on this phone only | ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል |
| `src/components/settings/grouped/AboutPanel.jsx:50` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Built | የግንባታ ቀን |
| `src/components/settings/grouped/AboutPanel.jsx:61` | [NEVER-REVIEWED] | `inline-ternary` | Settings | App info | መስመርቻ መረጃ |
| `src/components/settings/grouped/AboutPanel.jsx:66` | [NEVER-REVIEWED] | `inline-ternary` | Settings | more taps | ተጨማሪ መታ |
| `src/components/settings/grouped/AboutPanel.jsx:79` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Error & usage reporting | የስህተት እና አጠቃቀም ሪፖርት |
| `src/components/settings/grouped/AboutPanel.jsx:91` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Error & usage reporting | የስህተት እና አጠቃቀም ሪፖርት |
| `src/components/settings/grouped/HelpSupportPanel.jsx:16` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Common Questions | ተደጋጋሚ ጥያቄዎች |
| `src/components/settings/grouped/HelpSupportPanel.jsx:19` | [NEVER-REVIEWED] | `inline-ternary` | Settings | How do I remind a customer about dubie? | ዱቤ እንዴት ላስታውሳል? |
| `src/components/settings/grouped/HelpSupportPanel.jsx:27` | [NEVER-REVIEWED] | `inline-ternary` | Settings | How do I add a discount to a sale? | ሽያጭ ሲመዘገብ ቅናሽ እንዴት ልጨምር? |
| `src/components/settings/grouped/HelpSupportPanel.jsx:35` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Where is my data stored? | ውሂቤ ወዴት ይሄዳል? |
| `src/components/settings/groupedLabels.js:17` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | SHOP | ሱቅ |
| `src/components/settings/groupedLabels.js:18` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | MONEY & CREDIT | ገንዘብ እና ዱቤ |
| `src/components/settings/groupedLabels.js:19` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | MY APP | የእርስዎ መተግበሪያ |
| `src/components/settings/groupedLabels.js:22` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | MY ACCOUNT | የእርስዎ መለያ |
| `src/components/settings/groupedLabels.js:26` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Shop Profile | የሱቅ መገለጫ |
| `src/components/settings/groupedLabels.js:27` | [VERIFIED] | `locale-object` | Settings — grouped draft | Items | እቃዎች |
| `src/components/settings/groupedLabels.js:30` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Recurring Expenses | ወርሃዊ ወጪ |
| `src/components/settings/groupedLabels.js:31` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Dubie (Credit) Rules | የዱቤ ህጎች |
| `src/components/settings/groupedLabels.js:32` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Payment Channels | የክፍያ መንገዶች |
| `src/components/settings/groupedLabels.js:33` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Plan | እቅድ |
| `src/components/settings/groupedLabels.js:34` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Alerts & reminders | ማስታወቂያዎች |
| `src/components/settings/groupedLabels.js:35` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Remind customers | ለደንበኞች ማስታወቂያ |
| `src/components/settings/groupedLabels.js:36` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Backup & sync | መጠባበቂያ እና ማመሳሰል |
| `src/components/settings/groupedLabels.js:37` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Password & devices | የሚስጥር ቃል እና መሣሪያዎች |
| `src/components/settings/groupedLabels.js:38` | [VERIFIED] | `locale-object` | Settings — grouped draft | Appearance | መልክ |
| `src/components/settings/groupedLabels.js:39` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Language | ቋንቋ |
| `src/components/settings/groupedLabels.js:40` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Help & Support | እርዳታ እና ድጋፍ |
| `src/components/settings/groupedLabels.js:41` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | About Gebya | ስለ ገበያ |
| `src/components/settings/groupedLabels.js:42` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Sign out | ውጣ |
| `src/components/settings/groupedLabels.js:44` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | My alerts | የእኔ ማስታወቂያዎች |
| `src/components/settings/groupedLabels.js:45` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | My phone | የእኔ ስልክ |
| `src/components/settings/groupedLabels.js:46` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | My password | የእኔ የሚስጥር ቃል |
| `src/components/settings/groupedLabels.js:51` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | configured | ተዋቅሯል |
| `src/components/settings/groupedLabels.js:53` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | more taps | ተጨማሪ መታ |
| `src/components/settings/groupedLabels.js:56` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Sign out? | መውጣት? |
| `src/components/settings/groupedLabels.js:67` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Records not yet synced | ያልተመሳሰሉ መዝገቦች |
| `src/components/settings/groupedLabels.js:76` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Sync now | አሁን አማሳይ። |
| `src/components/settings/groupedLabels.js:77` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Sign out anyway | ምንም አልተከለከለም ውጣ |
| `src/components/settings/groupedLabels.js:79` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Set | ተዋቅሯል |
| `src/components/settings/groupedLabels.js:80` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — grouped draft | Not set | አልተዋቀረም |
| `src/components/settings/MyAccountPanel.jsx:96` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Owner | ባለቤት |
| `src/components/settings/MyAccountPanel.jsx:97` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Manager | ሥራ አስኪያጅ |
| `src/components/settings/MyAccountPanel.jsx:98` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Staff | ሰራተኛ |
| `src/components/settings/MyAccountPanel.jsx:152` | [NEVER-REVIEWED] | `inline-ternary` | Settings | No phone added | ስልክ አልተጨመረም |
| `src/components/settings/MyAccountPanel.jsx:172` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Dark/light mode, hide amounts | ጨለማ/ብርሃን ሁነታ፣ መጠኖችን ደብቅ |
| `src/components/settings/MyAccountPanel.jsx:184` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Notification preferences | የማስጠንቂያ ምርጫ |
| `src/components/settings/MyAccountPanel.jsx:199` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Empty | ባዶ |
| `src/components/settings/MyAccountPanel.jsx:225` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Not added | አልተጨመረም |
| `src/components/settings/MyAccountPanel.jsx:257` | [NEVER-REVIEWED] | `inline-ternary` | Settings | EN | አማ |
| `src/components/settings/MyAccountPanel.jsx:263` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Language | ቋንቋ |
| `src/components/settings/MyAccountPanel.jsx:276` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Switch to አማር‌ኛ | አማር‌ኛ በመረጡት |
| `src/components/settings/MyAccountPanel.jsx:302` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Get answers, report a problem | ጥያቄዎችን ያግኙ፡ ችግር ያመልክቱ |
| `src/components/settings/notificationGroups.js:4` | [VERIFIED] | `locale-object` | Settings | Sales | ሽያጭ |
| `src/components/settings/notificationGroups.js:5` | [NEVER-REVIEWED] | `locale-object` | Settings | Credit Given | ተሰጠ ብር |
| `src/components/settings/notificationGroups.js:6` | [NEVER-REVIEWED] | `locale-object` | Settings | Payments Received | ክፍያ ተቀባይ |
| `src/components/settings/notificationGroups.js:7` | [NEVER-REVIEWED] | `locale-object` | Settings | Supplier Payments | የአቅራቢያ ክፍያ |
| `src/components/settings/notificationGroups.js:8` | [NEVER-REVIEWED] | `locale-object` | Settings | Supplier Purchases | የአቅራቢያ ግዥስ |
| `src/components/settings/notificationGroups.js:9` | [VERIFIED] | `locale-object` | Settings | Expenses | ወጪ |
| `src/components/settings/notificationGroups.js:10` | [NEVER-REVIEWED] | `locale-object` | Settings | Staff Joined | ሰራተኛ ተቀላቅሏል |
| `src/components/settings/notificationGroups.js:11` | [NEVER-REVIEWED] | `locale-object` | Settings | Security Alerts | የደህንነት ማስጠንቂያ |
| `src/components/settings/notificationGroups.js:12` | [NEVER-REVIEWED] | `locale-object` | Settings | Overdue Payments | የጊዜ ያለፈ ክፍያ |
| `src/components/settings/notificationGroups.js:13` | [NEVER-REVIEWED] | `locale-object` | Settings | Device Approval | የስልክ ማጽደቅ |
| `src/components/settings/notificationGroups.js:14` | [NEVER-REVIEWED] | `locale-object` | Settings | Announcements | ማስታወቂያ |
| `src/components/settings/notificationGroups.js:15` | [NEVER-REVIEWED] | `locale-object` | Settings | Support Replies | የድጋፍ መልስ |
| `src/components/settings/notificationGroups.js:16` | [NEVER-REVIEWED] | `locale-object` | Settings | Staff Submissions | የሰራተኛ ስብስብ |
| `src/components/settings/notificationGroups.js:27` | [NEVER-REVIEWED] | `locale-object` | Settings | Money in | ገቢ ገንዘብ |
| `src/components/settings/notificationGroups.js:33` | [VERIFIED] | `locale-object` | Settings | Credit–Dubie | ዱቤ |
| `src/components/settings/notificationGroups.js:37` | [NEVER-REVIEWED] | `locale-object` | Settings | Cannot disable | መዝጋት አይቻልም |
| `src/components/settings/notificationGroups.js:41` | [NEVER-REVIEWED] | `locale-object` | Settings | Money out | ወጪ ገንዘብ |
| `src/components/settings/notificationGroups.js:47` | [NEVER-REVIEWED] | `locale-object` | Settings | Team | ቡድን |
| `src/components/settings/notificationGroups.js:53` | [NEVER-REVIEWED] | `locale-object` | Settings | Gebya & support | ገበያ እና ድጋፍ |
| `src/components/settings/NotificationPreferences.jsx:64` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Locked ON | የተወሠነ |
| `src/components/settings/NotificationPreferences.jsx:119` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Cannot disable | መዝጋት አይቻልም |
| `src/components/settings/NotificationPreferences.jsx:133` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Quiet Hours | የማስጠንቂያ ሰዓት |
| `src/components/settings/NotificationPreferences.jsx:144` | [NEVER-REVIEWED] | `inline-ternary` | Settings | From | ከ |
| `src/components/settings/NotificationPreferences.jsx:157` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Until | እስከ |
| `src/components/settings/NotificationPreferences.jsx:227` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Sign in to save preferences | መለያ ያስፈልጋል። ይግቡ። |
| `src/components/settings/NotificationPreferences.jsx:241` | [VERIFIED] | `inline-ternary` | Settings | Failed to save | ማስተካከል አልተሳካም |
| `src/components/settings/NotificationPreferences.jsx:254` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Sign in to save quiet hours | መለያ ያስፈልጋል። ይግቡ። |
| `src/components/settings/NotificationPreferences.jsx:275` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Sign in to reset preferences | መለያ ያስፈልጋል። ይግቡ። |
| `src/components/settings/NotificationPreferences.jsx:284` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Reset to defaults | ወደ ነባሪ ተመልሷል |
| `src/components/settings/NotificationPreferences.jsx:301` | [NEVER-REVIEWED] | `inline-ternary` | Settings | NOTIFICATION PREFERENCES | የማስጠንቂያ ምርጫ |
| `src/components/settings/NotificationPreferences.jsx:316` | [NEVER-REVIEWED] | `inline-ternary` | Settings | NOTIFICATION PREFERENCES | የማስጠንቂያ ምርጫ |
| `src/components/settings/NotificationPreferences.jsx:322` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Sign in to get alerts on this phone | ማስጠንቀቂያዎችን ለመቀበል ይግቡ |
| `src/components/settings/NotificationPreferences.jsx:339` | [NEVER-REVIEWED] | `inline-ternary` | Settings | NOTIFICATION PREFERENCES | የማስጠንቂያ ምርጫ |
| `src/components/settings/NotificationPreferences.jsx:344` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Could not load notification preferences. | የማስጠንቂያ ምርጫዎችን መጫን አልተቻለም። |
| `src/components/settings/NotificationPreferences.jsx:352` | [VERIFIED] | `inline-ternary` | Settings | Try again | እንደገና ሞክር |
| `src/components/settings/NotificationPreferences.jsx:363` | [NEVER-REVIEWED] | `inline-ternary` | Settings | NOTIFICATION PREFERENCES | የማስጠንቂያ ምርጫ |
| `src/components/settings/NotificationPreferences.jsx:372` | [NEVER-REVIEWED] | `inline-ternary` | Settings | What to receive | ምን ይላኩ |
| `src/components/settings/NotificationPreferences.jsx:377` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Saving... | በመቀየር... |
| `src/components/settings/NotificationPreferences.jsx:433` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Reset to defaults | ወደ ነባሪ ተመልስ |
| `src/components/settings/PaymentChannelsSection.jsx:63` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Payment channels | የክፍያ መንገዶች |
| `src/components/settings/PaymentChannelsSection.jsx:76` | [NEVER-REVIEWED] | `inline-ternary` | Settings | configured | ተዋቅሯል |
| `src/components/settings/PaymentChannelsSection.jsx:93` | [VERIFIED] | `inline-ternary` | Settings | Search banks and wallets... | ባንኮች እና ዋሌቶችን ፈልጉ... |
| `src/components/settings/PaymentChannelsSection.jsx:113` | [VERIFIED] | `inline-ternary` | Settings | Mobile wallets | ሞባይል ዋሌት |
| `src/components/settings/PaymentChannelsSection.jsx:133` | [VERIFIED] | `inline-ternary` | Settings | Banks | ባንኮች |
| `src/components/settings/PaymentChannelsSection.jsx:155` | [NEVER-REVIEWED] | `inline-ternary` | Settings | No results | ምንም ውጤት አልተገኘም |
| `src/components/settings/PaymentChannelsSection.jsx:172` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Remove this channel? | ይህን መንገድ ይሰርዙ? |
| `src/components/settings/PaymentChannelsSection.jsx:173` | [NEVER-REVIEWED] | `inline-ternary` | Settings | This channel will be removed from your list. | ይህ መንገድ ከዝርዝርዎ ይወገዳል። |
| `src/components/settings/PaymentChannelsSection.jsx:174` | [VERIFIED] | `inline-ternary` | Settings | Remove | አስወግድ |
| `src/components/settings/PaymentChannelsSection.jsx:175` | [VERIFIED] | `inline-ternary` | Settings | Cancel | ሰርዝ |
| `src/components/settings/PaymentChannelsSection.jsx:221` | [VERIFIED] | `inline-ternary` | Settings | Remove | አስወግድ |
| `src/components/settings/PaymentChannelsSection.jsx:264` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Same as shop phone | ከሱቅ ስልክ ጋር አንድ |
| `src/components/settings/ReminderSettings.jsx:12` | [NEVER-REVIEWED] | `locale-object` | Settings | Daily | በየቀኑ |
| `src/components/settings/ReminderSettings.jsx:13` | [NEVER-REVIEWED] | `locale-object` | Settings | Weekly | በየሳምንቱ |
| `src/components/settings/ReminderSettings.jsx:54` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Auto-reminders enabled | ራስ-ሰር ማስታወቂያ ተከፍቷል |
| `src/components/settings/ReminderSettings.jsx:55` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Auto-reminders paused | ራስ-ሰር ማስታወቂያ ተዘግቷል |
| `src/components/settings/ReminderSettings.jsx:60` | [VERIFIED] | `inline-ternary` | Settings | Failed to update | ማስተካከል አልተሳካም |
| `src/components/settings/ReminderSettings.jsx:76` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Reminder frequency updated | ድግግሞሽ ተስተካክሏል |
| `src/components/settings/ReminderSettings.jsx:82` | [VERIFIED] | `inline-ternary` | Settings | Failed to update | ማስተካከል አልተሳካም |
| `src/components/settings/ReminderSettings.jsx:94` | [NEVER-REVIEWED] | `inline-ternary` | Settings | AUTO REMINDERS | ራስ-ሰር ማስታወቂያ |
| `src/components/settings/ReminderSettings.jsx:101` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Reminder Notifications | ተገዢ ማስታወቂያ |
| `src/components/settings/ReminderSettings.jsx:110` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Reminders are paused | ማስታወቂያ ተዘግቷል |
| `src/components/settings/ReminderSettings.jsx:120` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Pause reminders | ማስታወቂያ አልተሰጠም |
| `src/components/settings/ReminderSettings.jsx:121` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Enable reminders | ማስታወቂያ አድረጹ |
| `src/components/settings/ReminderSettings.jsx:131` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Frequency: | ድግግሞሽ: |
| `src/components/settings/ReminderSettings.jsx:140` | [VERIFIED] | `inline-ternary` | Settings | Reminder frequency | ድግግሞሽ |
| `src/components/settings/tabs/DataTab.jsx:25` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Empty | ባዶ |
| `src/components/settings/tabs/DataTab.jsx:58` | [VERIFIED] | `inline-ternary` | Settings | Your Data | የእርስዎ ውሂብ |
| `src/components/settings/tabs/DataTab.jsx:77` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Display & Privacy | ማሳያ እና ግላዊነት |
| `src/components/settings/tabs/DataTab.jsx:78` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Dark/light mode, hide amounts | ጨለማ/ብርሃን ሁነታ፣ መጠኖችን ደብቅ |
| `src/components/settings/tabs/DataTab.jsx:88` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Error & usage reporting | የስህተት እና አጠቃቀም ሪፖርት |
| `src/components/settings/tabs/DataTab.jsx:100` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Error & usage reporting | የስህተት እና አጠቃቀም ሪፖርት |
| `src/components/settings/tabs/DataTab.jsx:117` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Install the App | መተግበሪያውን ይጫኑ |
| `src/components/settings/tabs/DataTab.jsx:118` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Use it like a native app — works offline too | እንደ መተግበሪያ ይክፈቱ — ከመስመር ውጭም ይሰራል |
| `src/components/settings/tabs/DataTab.jsx:128` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Sync Status | ማስተካከያ |
| `src/components/settings/tabs/DataTab.jsx:129` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Cloud sync status & backup | የውሂብ መስተካከያ ማስታወሻ |
| `src/components/settings/tabs/DataTab.jsx:138` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Help & Support | እርዳታ እና ድጋፍ |
| `src/components/settings/tabs/DataTab.jsx:139` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Get answers, report a problem | ጥያቄዎችን ያግኙ፡ ችግር ያመልክቱ |
| `src/components/settings/tabs/DataTab.jsx:145` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Common Questions | ተደጋጋሚ ጥያቄዎች |
| `src/components/settings/tabs/DataTab.jsx:148` | [NEVER-REVIEWED] | `inline-ternary` | Settings | How do I remind a customer about dubie? | ዱቤ እንዴት ላስታውሳል? |
| `src/components/settings/tabs/DataTab.jsx:156` | [NEVER-REVIEWED] | `inline-ternary` | Settings | How do I add a discount to a sale? | ሽያጭ ሲመዘገብ ቅናሽ እንዴት ልጨምር? |
| `src/components/settings/tabs/DataTab.jsx:164` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Where is my data stored? | ውሂቤ ወዴት ይሄዳል? |
| `src/components/settings/tabs/DataTab.jsx:179` | [NEVER-REVIEWED] | `inline-ternary` | Settings | About Gebya | ስለ ገበያ |
| `src/components/settings/tabs/DataTab.jsx:184` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Gebya · Business Notebook | Gebya · የንግድ ማስታወሻ |
| `src/components/settings/tabs/DataTab.jsx:187` | [NEVER-REVIEWED] | `inline-ternary` | Settings | All data stays on this phone only | ሁሉም ውሂብ በዚህ ስልክ ላይ ብቻ ይቀመጣል |
| `src/components/settings/tabs/DataTab.jsx:191` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Built | የግንባታ ቀን |
| `src/components/settings/tabs/MoneyTab.jsx:27` | [NEVER-REVIEWED] | `inline-ternary` | Settings | configured | መንገድ ዝግጁ |
| `src/components/settings/tabs/MoneyTab.jsx:28` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Set up a payment channel | አንድ መንገድ ያዋቅሩ |
| `src/components/settings/tabs/MoneyTab.jsx:47` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Payment Channels | የክፍያ መንገዶች |
| `src/components/settings/tabs/MoneyTab.jsx:67` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Dubie (Credit) Rules | የዱቤ ህጎች |
| `src/components/settings/tabs/MoneyTab.jsx:68` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Overdue threshold · reminders in Data tab | የዘገዬ ጊዜ · ማስታወቂያ በውሂብ ውስጥ |
| `src/components/settings/tabs/ShopTab.jsx:23` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Empty | ባዶ |
| `src/components/settings/tabs/ShopTab.jsx:26` | [NEVER-REVIEWED] | `inline-ternary` | Settings | ${activeItems.length} saved items | ${activeItems.length} እቃዎች ተቀምጠዋል |
| `src/components/settings/tabs/ShopTab.jsx:27` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Add to get started | ለመጀመር ይጨምሩ |
| `src/components/settings/tabs/ShopTab.jsx:30` | [NEVER-REVIEWED] | `inline-ternary` | Settings | None | ባዶ |
| `src/components/settings/tabs/ShopTab.jsx:33` | [NEVER-REVIEWED] | `inline-ternary` | Settings | ${recurringCount} monthly bills | ${recurringCount} ወርሃዊ ወጪ |
| `src/components/settings/tabs/ShopTab.jsx:34` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Rent, internet, electricity, etc. | ኪራይ፣ ኢንተርኔት፣ ወዘተ |
| `src/components/settings/tabs/ShopTab.jsx:58` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Shop Profile | የሱቅ መገለጫ |
| `src/components/settings/tabs/ShopTab.jsx:59` | [NEVER-REVIEWED] | `inline-ternary` | Settings | No name | ስም የለም |
| `src/components/settings/tabs/ShopTab.jsx:60` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Partial | ይጨምሩ |
| `src/components/settings/tabs/ShopTab.jsx:60` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Set | ተዋቅሯል |
| `src/components/settings/tabs/ShopTab.jsx:71` | [VERIFIED] | `inline-ternary` | Settings | Items | እቃዎች |
| `src/components/settings/tabs/ShopTab.jsx:88` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Recurring Expenses | ወርሃዊ ወጪ |
| `src/components/SettingsPage.jsx:62` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Owner | ባለቤት |
| `src/components/SettingsPage.jsx:63` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Manager | ሥራ አስኪያጅ |
| `src/components/SettingsPage.jsx:64` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Staff | ሰራተኛ |
| `src/components/SettingsPage.jsx:192` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Shop | ሱቅ |
| `src/components/SettingsPage.jsx:200` | [NEVER-REVIEWED] | `inline-ternary` | Settings | No phone added | ስልክ አልተጨመረም |
| `src/components/SettingsPage.jsx:217` | [NEVER-REVIEWED] | `inline-ternary` | Settings | Switch to አማር‌ኛ | አማር‌ኛ በመረጡት |
| `src/components/SettingsPage.jsx:382` | [NEVER-REVIEWED] | `inline-ternary` | Settings | App info | መስመርቻ መረጃ |
| `src/components/SettingsPage.jsx:389` | [NEVER-REVIEWED] | `inline-ternary` | Settings | more taps | ተጨማሪ መታ |
| `src/components/SideNav.jsx:6` | [NEVER-REVIEWED] | `locale-object` | App shell | Today | የዛሬ |
| `src/components/SideNav.jsx:7` | [VERIFIED] | `locale-object` | App shell | Credit | ዱቤ |
| `src/components/SideNav.jsx:8` | [VERIFIED] | `locale-object` | App shell | Report | ሪፖርት |
| `src/components/SideNav.jsx:9` | [NEVER-REVIEWED] | `locale-object` | App shell | Staff | ሰራተኞች |
| `src/components/SideNav.jsx:10` | [VERIFIED] | `locale-object` | App shell | More | ተጨማሪ |
| `src/components/staff/ReconStatusBadge.jsx:4` | [NEVER-REVIEWED] | `t-helper` | Staff | Waiting for your review | ሰራተኛ ልኳል |
| `src/components/staff/ReconStatusBadge.jsx:5` | [NEVER-REVIEWED] | `t-helper` | Staff | You reviewed — needs finalize | ባለቤት ተመልክቷል |
| `src/components/staff/ReconStatusBadge.jsx:6` | [NEVER-REVIEWED] | `t-helper` | Staff | Difference found | አልተስማማም |
| `src/components/staff/ReconStatusBadge.jsx:7` | [NEVER-REVIEWED] | `t-helper` | Staff | Settled | ተጠናቋል |
| `src/components/staff/ReconStatusBadge.jsx:8` | [NEVER-REVIEWED] | `t-helper` | Staff | Counted directly | ተፈትሟል |
| `src/components/staff/StaffActivityFeed.jsx:43` | [NEVER-REVIEWED] | `t-helper` | Staff | All | ሁሉም |
| `src/components/staff/StaffActivityFeed.jsx:44` | [VERIFIED] | `t-helper` | Staff | Sales | ሽያጭ |
| `src/components/staff/StaffActivityFeed.jsx:45` | [VERIFIED] | `t-helper` | Staff | Payments | ክፍያ |
| `src/components/staff/StaffActivityFeed.jsx:46` | [VERIFIED] | `t-helper` | Staff | Dubie | ዱቤ |
| `src/components/staff/StaffActivityFeed.jsx:62` | [VERIFIED] | `t-helper` | Staff | Today | ዛሬ |
| `src/components/staff/StaffActivityFeed.jsx:63` | [NEVER-REVIEWED] | `t-helper` | Staff | This week | በዚህ ሳምንት |
| `src/components/staff/StaffActivityFeed.jsx:64` | [NEVER-REVIEWED] | `t-helper` | Staff | This month | በዚህ ወር |
| `src/components/staff/StaffActivityFeed.jsx:65` | [NEVER-REVIEWED] | `t-helper` | Staff | Older | ቀደም ብሎ |
| `src/components/staff/StaffActivityFeed.jsx:117` | [NEVER-REVIEWED] | `t-helper` | Staff | activities | እንቅስቃሴዎች |
| `src/components/staff/StaffActivityFeed.jsx:118` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffActivityFeed.jsx:141` | [VERIFIED] | `t-helper` | Staff | Retry | እንደገና |
| `src/components/staff/StaffActivityFeed.jsx:154` | [NEVER-REVIEWED] | `t-helper` | Staff | Filter activities | የእንቅስቃሴ ያስተማረ |
| `src/components/staff/StaffAllMembers.jsx:39` | [NEVER-REVIEWED] | `t-helper` | Staff | All Staff | ሁሉም ሰራተኞች |
| `src/components/staff/StaffAllMembers.jsx:50` | [NEVER-REVIEWED] | `t-helper` | Staff | Search staff... | ሰራተኞችን ፈልግ... |
| `src/components/staff/StaffAllMembers.jsx:63` | [NEVER-REVIEWED] | `t-helper` | Staff | No matches | አልተገኘም |
| `src/components/staff/StaffAllMembers.jsx:63` | [NEVER-REVIEWED] | `t-helper` | Staff | No staff yet | እስካሁን ሰራተኞች የሉም |
| `src/components/staff/StaffAllMembers.jsx:96` | [NEVER-REVIEWED] | `t-helper` | Staff | Custom | የተበጀ |
| `src/components/staff/StaffAllMembers.jsx:106` | [VERIFIED] | `t-helper` | Staff | Active | ንቁ |
| `src/components/staff/StaffAllMembers.jsx:106` | [NEVER-REVIEWED] | `t-helper` | Staff | Inactive | ተሰናብቷል |
| `src/components/staff/StaffAllMembers.jsx:119` | [NEVER-REVIEWED] | `t-helper` | Staff | Role | ሚና |
| `src/components/staff/StaffAllMembers.jsx:123` | [NEVER-REVIEWED] | `t-helper` | Staff | Custom | የተበጀ |
| `src/components/staff/StaffAllMembers.jsx:158` | [NEVER-REVIEWED] | `t-helper` | Staff | Permissions | ፍቃዶች |
| `src/components/staff/StaffAllMembers.jsx:177` | [NEVER-REVIEWED] | `t-helper` | Staff | Owner permissions are full and cannot be edited | የባለቤት ፍቃዶች ሁሉም ሲሆኑ አይቀየሩም |
| `src/components/staff/StaffAllMembers.jsx:186` | [NEVER-REVIEWED] | `t-helper` | Staff | Deactivate | አቁም |
| `src/components/staff/StaffAllMembers.jsx:195` | [NEVER-REVIEWED] | `t-helper` | Staff | Reactivate | ንቁ አድርግ |
| `src/components/staff/StaffAttendance.jsx:43` | [NEVER-REVIEWED] | `t-helper` | Staff | Clocked in | ገባ |
| `src/components/staff/StaffAttendance.jsx:56` | [NEVER-REVIEWED] | `t-helper` | Staff | Clocked out | ወጣ |
| `src/components/staff/StaffAttendance.jsx:80` | [NEVER-REVIEWED] | `t-helper` | Staff | Attendance | መግቢያ መውጫ |
| `src/components/staff/StaffAttendance.jsx:85` | [NEVER-REVIEWED] | `t-helper` | Staff | Clock In | ግባ |
| `src/components/staff/StaffAttendance.jsx:89` | [NEVER-REVIEWED] | `t-helper` | Staff | Clock Out | ውጣ |
| `src/components/staff/StaffAttendance.jsx:98` | [NEVER-REVIEWED] | `t-helper` | Staff | Currently working | እየሠሩ ነው |
| `src/components/staff/StaffAttendance.jsx:107` | [NEVER-REVIEWED] | `t-helper` | Staff | No attendance records | የመግቢያ መውጫ ምዝገቦች የሉም |
| `src/components/staff/StaffAttendance.jsx:115` | [NEVER-REVIEWED] | `t-helper` | Staff | Now | አሁን |
| `src/components/staff/StaffAttendance.jsx:123` | [VERIFIED] | `t-helper` | Staff | Completed | ተጠናቀቀ |
| `src/components/staff/StaffCollectionForm.jsx:33` | [NEVER-REVIEWED] | `t-helper` | Staff | Submitted to owner | ለባለቤት አቀበረለክላው |
| `src/components/staff/StaffCollectionForm.jsx:36` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffCollectionForm.jsx:36` | [NEVER-REVIEWED] | `t-helper` | Staff | Cash: | ጥሬ: |
| `src/components/staff/StaffCollectionForm.jsx:38` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffCollectionForm.jsx:38` | [NEVER-REVIEWED] | `t-helper` | Staff | Transfer: | ዝውውር: |
| `src/components/staff/StaffCollectionForm.jsx:48` | [NEVER-REVIEWED] | `t-helper` | Staff | Difference found by owner | ባለቤት ልዙድ አስተዋውሏል |
| `src/components/staff/StaffCollectionForm.jsx:54` | [NEVER-REVIEWED] | `t-helper` | Staff | ✅ Settled by owner | ✅ ባለቤት ተስርቶ አደረገ |
| `src/components/staff/StaffCollectionForm.jsx:62` | [NEVER-REVIEWED] | `t-helper` | Staff | Update submission | አሻሽል |
| `src/components/staff/StaffCollectionForm.jsx:69` | [NEVER-REVIEWED] | `t-helper` | Staff | Today recorded | ዛሬ የተመዘገበ |
| `src/components/staff/StaffCollectionForm.jsx:71` | [NEVER-REVIEWED] | `t-helper` | Staff | sales | ሽያጮች |
| `src/components/staff/StaffCollectionForm.jsx:72` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffCollectionForm.jsx:72` | [NEVER-REVIEWED] | `t-helper` | Staff | Cash: | ጥሬ: |
| `src/components/staff/StaffCollectionForm.jsx:73` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffCollectionForm.jsx:73` | [NEVER-REVIEWED] | `t-helper` | Staff | Transfer: | ዝውውር: |
| `src/components/staff/StaffCollectionForm.jsx:79` | [NEVER-REVIEWED] | `t-helper` | Staff | Cash collected | የተሰበበ ጥሬ |
| `src/components/staff/StaffCollectionForm.jsx:89` | [NEVER-REVIEWED] | `t-helper` | Staff | Transfer | ዝውውር |
| `src/components/staff/StaffCollectionForm.jsx:104` | [NEVER-REVIEWED] | `t-helper` | Staff | cash | ጥሬ |
| `src/components/staff/StaffCollectionForm.jsx:109` | [NEVER-REVIEWED] | `t-helper` | Staff | Full amount | ሙሉ መጅን |
| `src/components/staff/StaffCollectionForm.jsx:115` | [VERIFIED] | `t-helper` | Staff | Note (optional) | ማስታወሻ |
| `src/components/staff/StaffCollectionForm.jsx:129` | [NEVER-REVIEWED] | `t-helper` | Staff | Submit collection | ስብስቡን ላክ |
| `src/components/staff/StaffCollectionForm.jsx:163` | [NEVER-REVIEWED] | `inline-ternary` | Staff | ✅ Owner accepted! Collection settled | ✅ ባለቤት ተቀባው አደረገ! ስብስብ ተስርቷል |
| `src/components/staff/StaffCollectionForm.jsx:168` | [NEVER-REVIEWED] | `inline-ternary` | Staff | ⚠️ Owner flagged a difference | ⚠️ ባለቤት ልዩነት አስተዋውሏል |
| `src/components/staff/StaffCollectionForm.jsx:173` | [NEVER-REVIEWED] | `inline-ternary` | Staff | 👀 Owner reviewed your submission | 👀 ባለቤት ስብስብ አድርጓል |
| `src/components/staff/StaffCollectionForm.jsx:186` | [NEVER-REVIEWED] | `t-helper` | Staff | Difference found by owner | ባለቤት ልዙድ አስተዋውሏል |
| `src/components/staff/StaffCollectionForm.jsx:192` | [NEVER-REVIEWED] | `t-helper` | Staff | ✅ Settled by owner | ✅ ባለቤት ተስርቶ አደረገ |
| `src/components/staff/StaffCollectionForm.jsx:204` | [NEVER-REVIEWED] | `t-helper` | Staff | My Collection | የእኔ ስብስብ |
| `src/components/staff/StaffCollectionForm.jsx:232` | [NEVER-REVIEWED] | `t-helper` | Staff | My Collection | የእኔ ስብስብ |
| `src/components/staff/StaffCollectionForm.jsx:232` | [NEVER-REVIEWED] | `t-helper` | Staff | Update Submission | አሻሽል |
| `src/components/staff/StaffCollectionForm.jsx:249` | [NEVER-REVIEWED] | `t-helper` | Staff | My Collection | የእኔ ስብስብ |
| `src/components/staff/StaffDeviceManager.jsx:4` | [NEVER-REVIEWED] | `t-helper` | Staff | Device Management | የመሳሪያ አስተዳደር |
| `src/components/staff/StaffDeviceManager.jsx:6` | [NEVER-REVIEWED] | `t-helper` | Staff | No pending devices | በመጠባበቅ ላይ ያሉ መሳሪያዎች የሉም |
| `src/components/staff/StaffDeviceManager.jsx:14` | [NEVER-REVIEWED] | `t-helper` | Staff | pending | በመጠባበቅ |
| `src/components/staff/StaffDeviceManager.jsx:20` | [NEVER-REVIEWED] | `t-helper` | Staff | Approve | አረጋግጥ |
| `src/components/staff/StaffDeviceManager.jsx:25` | [NEVER-REVIEWED] | `t-helper` | Staff | Reject | አቁም |
| `src/components/staff/StaffJoinCode.jsx:18` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to reset join code | ኮድ አልተሻከረም |
| `src/components/staff/StaffJoinCode.jsx:20` | [NEVER-REVIEWED] | `t-helper` | Staff | ✓ Join code reset | ✓ ኮድ ተሻከረ |
| `src/components/staff/StaffJoinCode.jsx:21` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to reset join code | ኮድ አልተሻከረም |
| `src/components/staff/StaffJoinCode.jsx:23` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to reset join code | ኮድ አልተሻከረም |
| `src/components/staff/StaffJoinCode.jsx:34` | [NEVER-REVIEWED] | `t-helper` | Staff | Join code | የመቀላቀል ኮድ |
| `src/components/staff/StaffJoinCode.jsx:47` | [NEVER-REVIEWED] | `t-helper` | Staff | ✓ Code copied | ✓ ኮድ ተቀድሷል |
| `src/components/staff/StaffJoinCode.jsx:53` | [NEVER-REVIEWED] | `t-helper` | Staff | Copy | ቅዳ |
| `src/components/staff/StaffJoinCode.jsx:61` | [NEVER-REVIEWED] | `t-helper` | Staff | Join code | የመቀላቀል ኮድ |
| `src/components/staff/StaffJoinCode.jsx:62` | [NEVER-REVIEWED] | `t-helper` | Staff | Use this code to join my shop: | እንደምትቀላቀሉ ኮድ: |
| `src/components/staff/StaffJoinCode.jsx:69` | [VERIFIED] | `t-helper` | Staff | Share | አጋራ |
| `src/components/staff/StaffJoinCode.jsx:83` | [NEVER-REVIEWED] | `t-helper` | Staff | Reset code | ኮድ ለአዲስ |
| `src/components/staff/StaffJoinCode.jsx:83` | [NEVER-REVIEWED] | `t-helper` | Staff | Resetting… | ያስቀምጠል… |
| `src/components/staff/StaffJoinCode.jsx:104` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to generate join code | ኮድ አልተፈጠረም |
| `src/components/staff/StaffJoinCode.jsx:106` | [NEVER-REVIEWED] | `t-helper` | Staff | ✓ Join code generated | ✓ የመቀላቀል ኮድ ተፈጠረ |
| `src/components/staff/StaffJoinCode.jsx:107` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to generate join code | ኮድ አልተፈጠረም |
| `src/components/staff/StaffJoinCode.jsx:109` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to generate join code | ኮድ አልተፈጠረም |
| `src/components/staff/StaffJoinCode.jsx:116` | [NEVER-REVIEWED] | `t-helper` | Staff | Generate join code for staff | የመቀላቀል ኮድ ፍጠር |
| `src/components/staff/StaffJoinCode.jsx:119` | [NEVER-REVIEWED] | `t-helper` | Staff | Generate a code to share with staff so they can join your shop. | ሰራተኞች እንዲቀላቀሉ ኮድ ይፍጠሩ። |
| `src/components/staff/StaffPastSettlements.jsx:20` | [NEVER-REVIEWED] | `t-helper` | Settlements | Past Settlements | ያለፉ ማስተካከያዎች |
| `src/components/staff/StaffPastSettlements.jsx:25` | [NEVER-REVIEWED] | `t-helper` | Settlements | Needs review | ክለሳ ይፈልጋል |
| `src/components/staff/StaffPastSettlements.jsx:54` | [VERIFIED] | `t-helper` | Settlements | birr | ብር |
| `src/components/staff/StaffPerformanceDashboard.jsx:49` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffPerformanceDashboard.jsx:51` | [NEVER-REVIEWED] | `t-helper` | Staff | Avg | ጨርሳ |
| `src/components/staff/StaffPerformanceDashboard.jsx:51` | [NEVER-REVIEWED] | `t-helper` | Staff | txns | ግብት |
| `src/components/staff/StaffPerformanceDashboard.jsx:89` | [NEVER-REVIEWED] | `inline-ternary` | Staff | Staff | ሰራተኛ |
| `src/components/staff/StaffPerformanceDashboard.jsx:131` | [NEVER-REVIEWED] | `t-helper` | Staff | No staff data available | የሰራተኛ ዝርዝር የለም |
| `src/components/staff/StaffPerformanceDashboard.jsx:132` | [NEVER-REVIEWED] | `t-helper` | Staff | Staff performance data appears here once sales are recorded | የሰራተኛ አለም ምክንያት ብወጋል ለጠቅም ተመልከቱ |
| `src/components/staff/StaffPerformanceDashboard.jsx:143` | [NEVER-REVIEWED] | `t-helper` | Staff | Staff Performance | የሰራተኞች አለም |
| `src/components/staff/StaffPerformanceDashboard.jsx:146` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffPerformanceDashboard.jsx:146` | [NEVER-REVIEWED] | `t-helper` | Staff | Team Avg | ቡድን ጨርሳ |
| `src/components/staff/StaffPerformanceDashboard.jsx:174` | [NEVER-REVIEWED] | `inline-ternary` | Staff | Top Performer | ረዢ ሰራተኛ |
| `src/components/staff/StaffPerformanceDashboard.jsx:182` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffPerformanceDashboard.jsx:185` | [NEVER-REVIEWED] | `t-helper` | Staff | txns | ግብት |
| `src/components/staff/StaffPerformanceDashboard.jsx:196` | [NEVER-REVIEWED] | `t-helper` | Staff | Transactions | መዝገብ |
| `src/components/staff/StaffPerformanceDashboard.jsx:201` | [NEVER-REVIEWED] | `t-helper` | Staff | Total Sales | አጠቃ ብር |
| `src/components/staff/StaffPerformanceDashboard.jsx:206` | [NEVER-REVIEWED] | `t-helper` | Staff | Cash | ጥሬ |
| `src/components/staff/StaffPerformanceDashboard.jsx:211` | [NEVER-REVIEWED] | `t-helper` | Staff | Transfer | ዝውውር |
| `src/components/staff/StaffPerformanceDashboard.jsx:239` | [NEVER-REVIEWED] | `t-helper` | Staff | Active Staff | ንቁ ሰራተኞች |
| `src/components/staff/StaffPerformanceDashboard.jsx:240` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffPerformanceDashboard.jsx:240` | [NEVER-REVIEWED] | `t-helper` | Staff | Team Total | ቡድን ጥሬ |
| `src/components/staff/StaffTasks.jsx:41` | [NEVER-REVIEWED] | `t-helper` | Staff | Task created | ተግባር ተፈጥሯል |
| `src/components/staff/StaffTasks.jsx:65` | [NEVER-REVIEWED] | `t-helper` | Staff | Delete task? | ተግባሩን ማጥፋት ይፈልጋሉ? |
| `src/components/staff/StaffTasks.jsx:68` | [NEVER-REVIEWED] | `t-helper` | Staff | Deleted | ጥፋታል |
| `src/components/staff/StaffTasks.jsx:102` | [NEVER-REVIEWED] | `t-helper` | Staff | Due | የሚጠበቅበት |
| `src/components/staff/StaffTasks.jsx:112` | [VERIFIED] | `t-helper` | Staff | Done | ተጠናቀቀ |
| `src/components/staff/StaffTasks.jsx:116` | [NEVER-REVIEWED] | `t-helper` | Staff | Reopen | ክፍት |
| `src/components/staff/StaffTasks.jsx:120` | [VERIFIED] | `t-helper` | Staff | Delete | ሰርዝ |
| `src/components/staff/StaffTasks.jsx:132` | [NEVER-REVIEWED] | `t-helper` | Staff | Tasks | ተግባሮች |
| `src/components/staff/StaffTasks.jsx:139` | [NEVER-REVIEWED] | `t-helper` | Staff | Add Task | ተግባር ጨምር |
| `src/components/staff/StaffTasks.jsx:139` | [VERIFIED] | `t-helper` | Staff | Cancel | ሰርዝ |
| `src/components/staff/StaffTasks.jsx:149` | [NEVER-REVIEWED] | `t-helper` | Staff | Task title | የተግባር ርዕስ |
| `src/components/staff/StaffTasks.jsx:163` | [NEVER-REVIEWED] | `t-helper` | Staff | Low | ዝቅተኛ |
| `src/components/staff/StaffTasks.jsx:164` | [NEVER-REVIEWED] | `t-helper` | Staff | Medium | መካከለኛ |
| `src/components/staff/StaffTasks.jsx:165` | [NEVER-REVIEWED] | `t-helper` | Staff | High | ከፍተኛ |
| `src/components/staff/StaffTasks.jsx:166` | [NEVER-REVIEWED] | `t-helper` | Staff | Urgent | አጡ |
| `src/components/staff/StaffTasks.jsx:179` | [NEVER-REVIEWED] | `t-helper` | Staff | Create Task | ተግባር ፍጠር |
| `src/components/staff/StaffTasks.jsx:188` | [NEVER-REVIEWED] | `t-helper` | Staff | No tasks yet | እስካሁን ተግባሮች የሉም |
| `src/components/staff/StaffTodayTeam.jsx:70` | [NEVER-REVIEWED] | `t-helper` | Staff | pending | በመጠባበቅ |
| `src/components/staff/StaffTodayTeam.jsx:76` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffTodayTeam.jsx:76` | [NEVER-REVIEWED] | `t-helper` | Staff | sales | ሽያጮች |
| `src/components/staff/StaffTodayTeam.jsx:80` | [NEVER-REVIEWED] | `t-helper` | Staff | No sales today | ዛሬ ሽያጥ የለም |
| `src/components/staff/StaffTodayTeam.jsx:90` | [NEVER-REVIEWED] | `t-helper` | Staff | Review | መርምር |
| `src/components/staff/StaffTodayTeam.jsx:93` | [VERIFIED] | `t-helper` | Staff | Settled | ተቀምጧል |
| `src/components/staff/StaffTodayTeam.jsx:99` | [NEVER-REVIEWED] | `t-helper` | Staff | Settle | አስተካክል |
| `src/components/staff/StaffTodayTeam.jsx:112` | [VERIFIED] | `t-helper` | Staff | Items | እቃዎች |
| `src/components/staff/StaffTodayTeam.jsx:116` | [NEVER-REVIEWED] | `t-helper` | Staff | Cash Sales | ጥሬ ሽያጭ |
| `src/components/staff/StaffTodayTeam.jsx:120` | [NEVER-REVIEWED] | `t-helper` | Staff | Transfer | ዝውውር |
| `src/components/staff/StaffTodayTeam.jsx:133` | [NEVER-REVIEWED] | `t-helper` | Staff | Awaiting review | ክለሳ ይጠበቃል |
| `src/components/staff/StaffTodayTeam.jsx:133` | [NEVER-REVIEWED] | `t-helper` | Staff | Last settled | የመጨረሻ ማስተካከያ |
| `src/components/staff/StaffTodayTeam.jsx:133` | [NEVER-REVIEWED] | `t-helper` | Staff | Settled today | ዛሬ ተቀምጧል |
| `src/components/staff/StaffTodayTeam.jsx:137` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffTodayTeam.jsx:144` | [NEVER-REVIEWED] | `t-helper` | Staff | Today's transactions | የዛሬ ግብይቶች |
| `src/components/staff/StaffTodayTeam.jsx:151` | [NEVER-REVIEWED] | `t-helper` | Staff | Settle | አስተካክል |
| `src/components/staff/StaffTodayTeam.jsx:157` | [NEVER-REVIEWED] | `t-helper` | Staff | No sales recorded today | ዛሬ ምንም ሽያጥ የለም |
| `src/components/staff/StaffTodayTeam.jsx:169` | [VERIFIED] | `t-helper` | Staff | Sale | ሽያጭ |
| `src/components/staff/StaffTodayTeam.jsx:176` | [VERIFIED] | `t-helper` | Staff | Credit | ዱቤ |
| `src/components/staff/StaffTodayTeam.jsx:179` | [NEVER-REVIEWED] | `t-helper` | Staff | Trans | ዝውውር |
| `src/components/staff/StaffTodayTeam.jsx:182` | [NEVER-REVIEWED] | `t-helper` | Staff | Cash | ጥሬ |
| `src/components/staff/StaffTodayTeam.jsx:190` | [VERIFIED] | `t-helper` | Staff | Total | ጠቅላላ |
| `src/components/staff/StaffTodayTeam.jsx:192` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/staff/StaffTodayTeam.jsx:214` | [NEVER-REVIEWED] | `t-helper` | Staff | Inactive | ተሰናብቷል |
| `src/components/staff/StaffTodayTeam.jsx:221` | [NEVER-REVIEWED] | `t-helper` | Staff | Reactivate | ንቁ አድርግ |
| `src/components/staff/StaffTodayTeam.jsx:231` | [NEVER-REVIEWED] | `t-helper` | Staff | Today's Team | የዛሬ ቡድን |
| `src/components/staff/StaffTodayTeam.jsx:233` | [VERIFIED] | `t-helper` | Staff | active | ንቁ |
| `src/components/staff/StaffTodayTeam.jsx:243` | [NEVER-REVIEWED] | `t-helper` | Staff | Invite your first team member | የመጀመሪያ ሰራተኛዎን ይጋብዙ |
| `src/components/staff/StaffTodayTeam.jsx:244` | [NEVER-REVIEWED] | `t-helper` | Staff | No team members yet | እስካሁን የቡድን አባላት የሉም |
| `src/components/staff/StaffTodayTeam.jsx:251` | [NEVER-REVIEWED] | `t-helper` | Staff | Inactive | ያልነቃ |
| `src/components/StaffPage.jsx:238` | [NEVER-REVIEWED] | `t-helper` | Staff | Team | ቡድን |
| `src/components/StaffPage.jsx:239` | [VERIFIED] | `t-helper` | Staff | Today | ዛሬ |
| `src/components/StaffPage.jsx:240` | [NEVER-REVIEWED] | `t-helper` | Staff | Performance | አገልግሎት |
| `src/components/StaffPage.jsx:241` | [NEVER-REVIEWED] | `t-helper` | Staff | Settlements | ማስተካከያ |
| `src/components/StaffPage.jsx:242` | [NEVER-REVIEWED] | `t-helper` | Staff | Activity | እንቅስቃሴ |
| `src/components/StaffPage.jsx:280` | [NEVER-REVIEWED] | `t-helper` | Staff | Something went wrong in the staff page. Please try refreshing. | በየሰራተኛ ገጠ በዝሬ ቀረሽ. እባክዎ ይሞክሩ። |
| `src/components/StaffPage.jsx:280` | [NEVER-REVIEWED] | `t-helper` | Staff | Staff | የሰራተኛ |
| `src/components/StaffPage.jsx:285` | [NEVER-REVIEWED] | `t-helper` | Staff | Main navigation | ዋና አሸግንት |
| `src/components/StaffPage.jsx:307` | [NEVER-REVIEWED] | `t-helper` | Staff | Add Staff | ሰራተኛ አክሙ |
| `src/components/StaffPage.jsx:315` | [NEVER-REVIEWED] | `t-helper` | Staff | Add Staff Member | ሰራተኛ አክሙ |
| `src/components/StaffPage.jsx:318` | [NEVER-REVIEWED] | `t-helper` | Staff | Enter staff details to add them to your shop. | የሰራተኛ ዝርዝር ያስገቡ። |
| `src/components/StaffPage.jsx:328` | [NEVER-REVIEWED] | `t-helper` | Staff | Display name (optional) | ስም ለማሳጥ (አርጣ) |
| `src/components/StaffPage.jsx:332` | [VERIFIED] | `t-helper` | Staff | Display name | ስም |
| `src/components/StaffPage.jsx:340` | [VERIFIED] | `t-helper` | Staff | Phone number | ስልክ ቁጥር |
| `src/components/StaffPage.jsx:343` | [VERIFIED] | `t-helper` | Staff | Phone number | ስልክ ቁጥር |
| `src/components/StaffPage.jsx:347` | [NEVER-REVIEWED] | `t-helper` | Staff | Role | ሚና |
| `src/components/StaffPage.jsx:353` | [NEVER-REVIEWED] | `t-helper` | Staff | Role | ሚና |
| `src/components/StaffPage.jsx:355` | [NEVER-REVIEWED] | `t-helper` | Staff | Cashier | ክራሚያ |
| `src/components/StaffPage.jsx:356` | [NEVER-REVIEWED] | `t-helper` | Staff | Viewer | ተመልካች |
| `src/components/StaffPage.jsx:357` | [NEVER-REVIEWED] | `t-helper` | Staff | Manager | አስተዳዳሪ |
| `src/components/StaffPage.jsx:358` | [NEVER-REVIEWED] | `t-helper` | Staff | Trusted Staff | ተስፋ ያለው ሰራተኛ |
| `src/components/StaffPage.jsx:373` | [VERIFIED] | `t-helper` | Staff | Cancel | ሰርዝ |
| `src/components/StaffPage.jsx:379` | [NEVER-REVIEWED] | `t-helper` | Staff | A valid Ethiopian phone number is required | ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስፈልጋል |
| `src/components/StaffPage.jsx:396` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to add staff. Please try again. | ሰራተኛ ማከል አልተመለሰም። |
| `src/components/StaffPage.jsx:405` | [NEVER-REVIEWED] | `t-helper` | Staff | Add | አክሙ |
| `src/components/StaffPage.jsx:440` | [NEVER-REVIEWED] | `t-helper` | Staff | Staff submissions pending review | የሰራተኞች ስብስብ ክለሳ ይፈልጋል |
| `src/components/StaffPage.jsx:443` | [NEVER-REVIEWED] | `t-helper` | Staff | staff member(s) have submitted their collection | ሰራተኞች ስብስባቸውን ልከዋል |
| `src/components/StaffPage.jsx:449` | [NEVER-REVIEWED] | `t-helper` | Staff | Review | ክለሳ |
| `src/components/StaffPage.jsx:460` | [NEVER-REVIEWED] | `t-helper` | Staff | Needs attention | ክለሳ ይፈልጋል |
| `src/components/StaffPage.jsx:473` | [NEVER-REVIEWED] | `t-helper` | Staff | Last settled | የመጨረሻ ማስተካከያ |
| `src/components/StaffPage.jsx:473` | [NEVER-REVIEWED] | `t-helper` | Staff | Never settled | በጭረት አላስተካከለም |
| `src/components/StaffPage.jsx:476` | [VERIFIED] | `t-helper` | Staff | birr | ብር |
| `src/components/StaffPage.jsx:476` | [NEVER-REVIEWED] | `t-helper` | Staff | Est. | ተገምቶ |
| `src/components/StaffPage.jsx:485` | [NEVER-REVIEWED] | `t-helper` | Staff | Review | መርምር |
| `src/components/StaffPage.jsx:491` | [NEVER-REVIEWED] | `t-helper` | Staff | Settle | አስተካክል |
| `src/components/StaffPage.jsx:554` | [NEVER-REVIEWED] | `t-helper` | Staff | Activity Feed | የእንቅስቃሴ መረጃ |
| `src/components/StaffPage.jsx:609` | [NEVER-REVIEWED] | `t-helper` | Staff | Remove all permissions? | ሁሉም ፍቃዶች ይቺርዳሉ? |
| `src/components/StaffPage.jsx:610` | [NEVER-REVIEWED] | `t-helper` | Staff | This staff member will not be able to do anything in the app. Proceed? | ይህ ሰራተኛ በቀላሉ ምንም አይችልም። ሙሉ? |
| `src/components/StaffPage.jsx:611` | [NEVER-REVIEWED] | `t-helper` | Staff | Proceed | ሙሉ |
| `src/components/StaffPage.jsx:612` | [VERIFIED] | `t-helper` | Staff | Cancel | ሰርዝ |
| `src/components/StaffPage.jsx:620` | [NEVER-REVIEWED] | `t-helper` | Staff | Grant "${store.pendingPermChange.label}"? | "${store.pendingPermChange.label}" ይስጡ? |
| `src/components/StaffPage.jsx:620` | [NEVER-REVIEWED] | `t-helper` | Staff | Revoke "${store.pendingPermChange.label}"? | "${store.pendingPermChange.label}" ያስወግዱ? |
| `src/components/StaffPage.jsx:621` | [NEVER-REVIEWED] | `t-helper` | Staff | Change permission for ${store.pendingPermChange.member.displayName \|\| store.pendingPermChange.member.display_name \|\| 'this member'}? | ለ${store.pendingPermChange.member.displayName \|\| store.pendingPermChange.member.display_name \|\| 'ይህ አባል'} ፍቃድ ይቀየር? |
| `src/components/StaffPage.jsx:622` | [NEVER-REVIEWED] | `t-helper` | Staff | Confirm | አረጋግጥ |
| `src/components/StaffPage.jsx:623` | [VERIFIED] | `t-helper` | Staff | Cancel | ሰርዝ |
| `src/components/StaffPage.jsx:631` | [NEVER-REVIEWED] | `t-helper` | Staff | Change role to ${store.pendingRoleChange.label}? | ሚና ወደ ${store.pendingRoleChange.label} ይቀየር? |
| `src/components/StaffPage.jsx:632` | [NEVER-REVIEWED] | `t-helper` | Staff | This will update ${store.pendingRoleChange.member.displayName \|\| store.pendingRoleChange.member.display_name \|\| 'this member'}'s permissions to match the ${store.pendingRoleChange.label} role. | የ${store.pendingRoleChange.member.displayName \|\| store.pendingRoleChange.member.display_name \|\| 'ይህ አባል'} ፍቃዶች ወደ ${store.pendingRoleChange.label} ሚና ይቀየራሉ። |
| `src/components/StaffPage.jsx:633` | [NEVER-REVIEWED] | `t-helper` | Staff | Change Role | ሚና ቀይር |
| `src/components/StaffPage.jsx:634` | [VERIFIED] | `t-helper` | Staff | Cancel | ሰርዝ |
| `src/components/StaffPage.jsx:642` | [NEVER-REVIEWED] | `t-helper` | Staff | Deactivate ${store.pendingDeactivation.name}? | ${store.pendingDeactivation.name}ን ያቁሙ? |
| `src/components/StaffPage.jsx:643` | [NEVER-REVIEWED] | `t-helper` | Staff | They will not be able to access the shop until reactivated. Their sales history is preserved. | እስኪነቁ ድረስ ሱቁን መጠቀም አይችሉም። የሽያጭ ታሪካቸው ይቆያል። |
| `src/components/StaffPage.jsx:644` | [NEVER-REVIEWED] | `t-helper` | Staff | Deactivate | አቁም |
| `src/components/StaffPage.jsx:645` | [VERIFIED] | `t-helper` | Staff | Cancel | ሰርዝ |
| `src/components/StaffPage.jsx:651` | [NEVER-REVIEWED] | `t-helper` | Staff | Could not deactivate — please try again | ማቆም አልተቻለም — እባክዎ እንደገና ይሞክሩ |
| `src/components/SupplierDetail.jsx:113` | [VERIFIED] | `inline-ternary` | Suppliers | Back | ተመለስ |
| `src/components/SupplierDetail.jsx:124` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | OPEN | ቆይቷል |
| `src/components/SupplierDetail.jsx:134` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Edit supplier | አስተካክል |
| `src/components/SupplierDetail.jsx:167` | [VERIFIED] | `inline-ternary` | Suppliers | Add photo | ፎቶ ይጨምሩ |
| `src/components/SupplierDetail.jsx:208` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | No phone | ስልክ የለም |
| `src/components/SupplierDetail.jsx:244` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | open | ቆይቷል |
| `src/components/SupplierDetail.jsx:251` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | I owe | ለመክፈል |
| `src/components/SupplierDetail.jsx:273` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | entries | መዝገብ |
| `src/components/SupplierDetail.jsx:277` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | First purchase | የመጀመሪያ ግዢ |
| `src/components/SupplierDetail.jsx:298` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | History | መዝገብ |
| `src/components/SupplierDetail.jsx:306` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | No entries yet | መዝገብ የለም |
| `src/components/SupplierDetail.jsx:387` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | PURCHASE (+) | ግዢ ጨምር (+) |
| `src/components/SupplierDetail.jsx:405` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | PAY (-) | ክፍያ (-) |
| `src/components/SupplierDetail.jsx:411` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Saved on this phone only | መረጃው በዚህ ስልክ ብቻ ይቀመጣል |
| `src/components/SupplierDetail.jsx:459` | [VERIFIED] | `inline-ternary` | Suppliers | Payment | ክፍያ |
| `src/components/SupplierDetail.jsx:460` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Purchase | ግዢ |
| `src/components/SupplierForm.jsx:83` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Edit supplier | አቅራቢ አስተካክል |
| `src/components/SupplierForm.jsx:84` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Add supplier | አቅራቢ አክል |
| `src/components/SupplierForm.jsx:87` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Someone you buy from on credit | የምትገዙበት ሰው |
| `src/components/SupplierForm.jsx:143` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Take a photo (optional) | ፎቶ ይውሰዱ (አማራጭ) |
| `src/components/SupplierForm.jsx:162` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Replace | መልሰው ይውሰዱ |
| `src/components/SupplierForm.jsx:171` | [VERIFIED] | `inline-ternary` | Suppliers | Remove | አስወግድ |
| `src/components/SupplierForm.jsx:184` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Add Photo | ፎቶ ይምረጡ |
| `src/components/SupplierForm.jsx:197` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Supplier name | የአቅራቢ ስም |
| `src/components/SupplierForm.jsx:203` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | e.g. Kiros Coffee Wholesale | ለምሳሌ ቡና ቤት ኪሮስ |
| `src/components/SupplierForm.jsx:213` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Phone | ስልክ |
| `src/components/SupplierForm.jsx:215` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | optional | አማራጭ |
| `src/components/SupplierForm.jsx:270` | [VERIFIED] | `inline-ternary` | Suppliers | Note (optional) | ማስታወሻ (አማራጭ) |
| `src/components/SupplierForm.jsx:275` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | e.g. wholesale coffee distributor | ለምሳሌ ጥቅል ቡና አከፋፋይ |
| `src/components/SupplierForm.jsx:283` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Stored on this phone only | መረጃው በዚህ ስልክ ላይ ብቻ ይቀመጣል |
| `src/components/SupplierForm.jsx:300` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Saving… | እያስቀመጥኩ… |
| `src/components/SupplierForm.jsx:302` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Save changes | አስተካክል |
| `src/components/SupplierForm.jsx:303` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Save supplier | አስቀምጥ |
| `src/components/SupplierTransactionSheet.jsx:121` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | ✏️ Edit payment | ✏️ ክፍያ አስተካክል |
| `src/components/SupplierTransactionSheet.jsx:122` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | ✏️ Edit purchase | ✏️ ግዢ አስተካክል |
| `src/components/SupplierTransactionSheet.jsx:124` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | − Payment | − ክፍያ |
| `src/components/SupplierTransactionSheet.jsx:125` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | + Buy | + ግዢ |
| `src/components/SupplierTransactionSheet.jsx:127` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Update | አስተካክል |
| `src/components/SupplierTransactionSheet.jsx:129` | [VERIFIED] | `inline-ternary` | Suppliers | Save payment | ክፍያ አስቀምጥ |
| `src/components/SupplierTransactionSheet.jsx:130` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Save purchase | ግዢ አስቀምጥ |
| `src/components/SupplierTransactionSheet.jsx:195` | [VERIFIED] | `inline-ternary` | Suppliers | Back | ተመለስ |
| `src/components/SupplierTransactionSheet.jsx:230` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Currently owed | አሁን ለመክፈል |
| `src/components/SupplierTransactionSheet.jsx:239` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | After | ከዚህ በኋላ |
| `src/components/SupplierTransactionSheet.jsx:250` | [VERIFIED] | `inline-ternary` | Suppliers | Amount | መጠን |
| `src/components/SupplierTransactionSheet.jsx:280` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Payment Method | የክፍያ ዘዴ |
| `src/components/SupplierTransactionSheet.jsx:315` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Nothing outstanding to pay | ለመክፈል ምንም የለም |
| `src/components/SupplierTransactionSheet.jsx:320` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Payment exceeds what is owed | ከዱቤ በላይ ነው |
| `src/components/SupplierTransactionSheet.jsx:327` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Note (optional) | መልእክት (አማራጭ) |
| `src/components/SupplierTransactionSheet.jsx:332` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | e.g. current stock status | ለምሳሌ የትንዳገብ ወቅታዊ ሁኔታ |
| `src/components/SupplierTransactionSheet.jsx:344` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | What did you buy (optional) | ምን ገዙ (አማራጭ) |
| `src/components/SupplierTransactionSheet.jsx:351` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | e.g. 5 bags coffee | ለምሳሌ 5 ቦርሳ ቡና |
| `src/components/SupplierTransactionSheet.jsx:407` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | photos | ፎቶዎች |
| `src/components/SupplierTransactionSheet.jsx:455` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Due date (optional) | የሚከፈልበት ቀን |
| `src/components/SupplierTransactionSheet.jsx:487` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Pick | ምረጥ |
| `src/components/SupplierTransactionSheet.jsx:516` | [NEVER-REVIEWED] | `inline-ternary` | Suppliers | Saving… | እያስቀመጥኩ… |
| `src/components/SyncStatusIndicator.jsx:62` | [NEVER-REVIEWED] | `inline-ternary` | Other | Sign in to sync your data. | ለማመሳሰል እባክዎ ይግቡ። |
| `src/components/SyncStatusIndicator.jsx:117` | [NEVER-REVIEWED] | `inline-ternary` | Other | Just now | አሁን |
| `src/components/SyncStatusIndicator.jsx:118` | [NEVER-REVIEWED] | `inline-ternary` | Other | ago | በፊት |
| `src/components/SyncStatusIndicator.jsx:118` | [NEVER-REVIEWED] | `inline-ternary` | Other | min | ደቂቃ |
| `src/components/SyncStatusIndicator.jsx:121` | [NEVER-REVIEWED] | `inline-ternary` | Other | ago | በፊት |
| `src/components/SyncStatusIndicator.jsx:121` | [NEVER-REVIEWED] | `inline-ternary` | Other | hr | ሰዓት |
| `src/components/SyncStatusIndicator.jsx:124` | [NEVER-REVIEWED] | `inline-ternary` | Other | ago | በፊት |
| `src/components/SyncStatusIndicator.jsx:124` | [VERIFIED] | `inline-ternary` | Other | day | ቀን |
| `src/components/SyncStatusIndicator.jsx:134` | [VERIFIED] | `inline-ternary` | Other | Retry | እንደገና ሞክር |
| `src/components/SyncStatusIndicator.jsx:142` | [NEVER-REVIEWED] | `inline-ternary` | Other | Syncing... | የተላሳዊ ማስተካከያ... |
| `src/components/SyncStatusIndicator.jsx:151` | [NEVER-REVIEWED] | `inline-ternary` | Other | Pending | የተመለከተው |
| `src/components/SyncStatusIndicator.jsx:153` | [NEVER-REVIEWED] | `inline-ternary` | Other | Sync | ማስተካከያ |
| `src/components/SyncStatusIndicator.jsx:163` | [NEVER-REVIEWED] | `inline-ternary` | Other | Sync | ማስተካከያ |
| `src/components/SyncStatusIndicator.jsx:170` | [NEVER-REVIEWED] | `inline-ternary` | Other | First sync pending | የመጀመሪያ ማስተካከያ |
| `src/components/SyncStatusIndicator.jsx:172` | [NEVER-REVIEWED] | `inline-ternary` | Other | Sync | ማስተካከያ |
| `src/components/TimelineView.jsx:24` | [NEVER-REVIEWED] | `inline-ternary` | Other | All | ሁሉም |
| `src/components/TimelineView.jsx:25` | [VERIFIED] | `inline-ternary` | Other | Sales | ሽያጭ |
| `src/components/TimelineView.jsx:26` | [VERIFIED] | `inline-ternary` | Other | Expenses | ወጪ |
| `src/components/TimelineView.jsx:27` | [NEVER-REVIEWED] | `inline-ternary` | Other | Collections | መሰብሰብ |
| `src/components/TimelineView.jsx:28` | [VERIFIED] | `inline-ternary` | Other | Credit | ዱቤ |
| `src/components/TimelineView.jsx:40` | [NEVER-REVIEWED] | `inline-ternary` | Other | ½ Partial | ½ ከፊል |
| `src/components/TimelineView.jsx:44` | [NEVER-REVIEWED] | `inline-ternary` | Other | Cash | ጥሬ |
| `src/components/TimelineView.jsx:62` | [NEVER-REVIEWED] | `inline-ternary` | Other | Export | ላክ |
| `src/components/TimelineView.jsx:99` | [NEVER-REVIEWED] | `inline-ternary` | Other | No entries yet | ምንም እንቅስቃሴ የለም |
| `src/components/TimelineView.jsx:128` | [NEVER-REVIEWED] | `inline-ternary` | Other | Record | መዝገብ |
| `src/components/TimelineView.jsx:141` | [NEVER-REVIEWED] | `inline-ternary` | Other | View transaction photo | የመዝገቡን ፎቶ ይመልከቱ |
| `src/components/TodayTab.jsx:119` | [NEVER-REVIEWED] | `inline-ternary` | Other | More entries | ተጨማሪ ምዝገቦች |
| `src/components/TodayTab.jsx:155` | [VERIFIED] | `inline-ternary` | Other | ENTRIES | ምዝገባዎች |
| `src/components/TodayTab.jsx:158` | [VERIFIED] | `inline-ternary` | Other | Share | አጋራ |
| `src/components/TodayTab.jsx:165` | [VERIFIED] | `inline-ternary` | Other | No entries yet | ገና ምንም ምዝገባ የለም |
| `src/components/TodayTab.jsx:166` | [VERIFIED] | `inline-ternary` | Other | Tap above to start | ለመጀመር ከላይ ይጫኑ |
| `src/components/TransactionRow.jsx:27` | [VERIFIED] | `inline-ternary` | Other | Payment | ክፍያ |
| `src/components/TransactionRow.jsx:28` | [VERIFIED] | `inline-ternary` | Other | Credit | ዱቤ |
| `src/components/TransactionRow.jsx:29` | [VERIFIED] | `inline-ternary` | Other | Reversal | ሰርዝ |
| `src/components/TransactionRow.jsx:46` | [VERIFIED] | `inline-ternary` | Other | Paid | ተከፍሏል |
| `src/components/TransferSheet.jsx:81` | [NEVER-REVIEWED] | `inline-ternary` | Other | Transfer Credit | ዱቤ ማስተላለፍ |
| `src/components/TransferSheet.jsx:101` | [NEVER-REVIEWED] | `inline-ternary` | Other | From | ከ |
| `src/components/TransferSheet.jsx:121` | [NEVER-REVIEWED] | `inline-ternary` | Other | Current balance | የአሁን ዱቤ |
| `src/components/TransferSheet.jsx:130` | [NEVER-REVIEWED] | `inline-ternary` | Other | To | ለማን |
| `src/components/TransferSheet.jsx:169` | [NEVER-REVIEWED] | `inline-ternary` | Other | Type customer name... | የደንበኛ ስም ይተይቡ... |
| `src/components/TransferSheet.jsx:208` | [VERIFIED] | `inline-ternary` | Other | Amount | መጠን |
| `src/components/TransferSheet.jsx:253` | [NEVER-REVIEWED] | `inline-ternary` | Other | Amount exceeds available balance | መጠኑ ከዱቤው ይበልጣል |
| `src/components/TransferSheet.jsx:273` | [NEVER-REVIEWED] | `inline-ternary` | Other | Transferring... | በማስተላለፍ ላይ... |
| `src/components/TransferSheet.jsx:276` | [NEVER-REVIEWED] | `inline-ternary` | Other | Transfer Credit | ዱቤ አስተላልፍ |
| `src/components/TxRow.jsx:26` | [VERIFIED] | `inline-ternary` | Other | credit | ዱቤ |
| `src/components/TxRow.jsx:43` | [VERIFIED] | `inline-ternary` | Other | disc | ቅናሽ |
| `src/components/TxRow.jsx:56` | [VERIFIED] | `inline-ternary` | Other | View transaction photo | የግብይት ፎቶ ይመልከቱ |
| `src/components/TxRow.jsx:65` | [VERIFIED] | `inline-ternary` | Other | Show items | እቃዎችን አሳይ |
| `src/components/TxRow.jsx:73` | [VERIFIED] | `inline-ternary` | Other | More | ተጨማሪ |
| `src/components/TxRow.jsx:79` | [VERIFIED] | `inline-ternary` | Other | Edit | አርትዕ |
| `src/components/TxRow.jsx:83` | [VERIFIED] | `inline-ternary` | Other | Delete | ሰርዝ |
| `src/components/TxRow.jsx:109` | [VERIFIED] | `inline-ternary` | Other | Discount | ቅናሽ |
| `src/components/TxRow.jsx:117` | [VERIFIED] | `inline-ternary` | Other | Excess | በላይ |
| `src/components/TxRow.jsx:117` | [VERIFIED] | `inline-ternary` | Other | Unaccounted | ቀሪ |
| `src/hooks/useShopOps.js:47` | [NEVER-REVIEWED] | `inline-ternary` | Other | Already exists | ይህ አስቀድሞ አለ |
| `src/labels/onboarding.js:25` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Two ways to use Gebya | ገበያን ለመጠቀም ሁለት መንገዶች |
| `src/labels/onboarding.js:26` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Select Account Type | የአጠቃቀም አይነት ይምረጡ |
| `src/labels/onboarding.js:27` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Shop Owner | የሱቅ ባለቤት |
| `src/labels/onboarding.js:28` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Create your own notebook | የራስዎን ማስታወሻ ይፍጠሩ |
| `src/labels/onboarding.js:29` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Join a Shop | ሱቅ ይቀላቀሉ |
| `src/labels/onboarding.js:30` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Connect as a staff member | እንደ ሰራተኛ ይገናኙ |
| `src/labels/onboarding.js:31` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | ወደ አማርኛ ቀይር | Switch to English |
| `src/labels/onboarding.js:32` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | አማርኛ | English |
| `src/labels/onboarding.js:33` | [VERIFIED] | `locale-object` | Onboarding — labels | Back | ተመለስ |
| `src/labels/onboarding.js:34` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Set up your notebook | የሱቅዎን ማስታወሻ ደብተር ያዘጋጁ |
| `src/labels/onboarding.js:35` | [VERIFIED] | `locale-object` | Onboarding — labels | Your Name | ስም |
| `src/labels/onboarding.js:36` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Enter your name | ስምዎን ያስገቡ |
| `src/labels/onboarding.js:37` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Please enter your name | እባክዎ ስም ያስገቡ |
| `src/labels/onboarding.js:38` | [VERIFIED] | `locale-object` | Onboarding — labels | Phone Number | ስልክ ቁጥር |
| `src/labels/onboarding.js:39` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Enter a valid phone number | እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ |
| `src/labels/onboarding.js:40` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Saving... | በማስቀመጥ ላይ... |
| `src/labels/onboarding.js:41` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Start | ጀምር |
| `src/labels/onboarding.js:63` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Continue without number | ያለ ቁጥር ቀጥሉ |
| `src/labels/onboarding.js:64` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Onboarding — labels | Change number | ቁጥር ይቀይሩ |
| `src/labels/settings.js:9` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Set shop name | የሱቅ ስም ያስገቡ |
| `src/labels/settings.js:10` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Add shop phone number | የስልክ ቁጥር ያስገቡ |
| `src/labels/settings.js:11` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Set up a payment channel | የክፍያ መንገድ ያዋቅሩ |
| `src/labels/settings.js:12` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Add items to catalog | እቃዎች ያስገቡ |
| `src/labels/settings.js:13` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Add recurring expenses | ወርሃዊ ወጪ ይመዝግቡ |
| `src/labels/settings.js:14` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Add › | ያስገቡ › |
| `src/labels/settings.js:15` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Setup › | ያዋቅሩ › |
| `src/labels/settings.js:18` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Add › | ይመዝግቡ › |
| `src/labels/settings.js:19` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | All set up | ሁሉም ተዋቅሯል |
| `src/labels/settings.js:20` | [VERIFIED] | `locale-object` | Settings — labels | Details | ተጨማሪ |
| `src/labels/settings.js:21` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Shop | ሱቅ |
| `src/labels/settings.js:32` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Unlimited staff members | ያልተገደበ ሰራተኞች |
| `src/labels/settings.js:33` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Unlimited monthly transactions | ያልተገደበ ወርሃዊ ግብይቶች |
| `src/labels/settings.js:34` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Advanced reports & analytics | የላቀ ሪፖርቶች እና ትንታኔ |
| `src/labels/settings.js:35` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Multi-shop management | ባለብዙ ሱቅ አስተዳደር |
| `src/labels/settings.js:36` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Priority support | ቅድሚያ ድጋፍ |
| `src/labels/settings.js:37` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Free Plan | ነፃ ፕላን |
| `src/labels/settings.js:38` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Limited staff and reports | የሰራተኞች እና የሪፖርት ገደቦች አሉ |
| `src/labels/settings.js:39` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Staff | ሰራተኞች |
| `src/labels/settings.js:40` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Monthly tx | ወርሃዊ ግብይቶች |
| `src/labels/settings.js:41` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Upgrade to Plus | ወደ Plus አሻሽል |
| `src/labels/settings.js:43` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Upgrade Now | ወደ Plus አሻሽል |
| `src/labels/settings.js:44` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Upgrading... | በመስራት ላይ... |
| `src/labels/settings.js:45` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Upgraded to Gebya Plus! 🎉 | ወደ Gebya Plus ተሻሽሏል! 🎉 |
| `src/labels/settings.js:46` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Something went wrong | እባክዎ እንደገና ይሞክሩ |
| `src/labels/settings.js:47` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Unlock everything and scale your business | ሁሉንም ገደቦች ይክፈቱ እና የንግድዎን አቅም ይጨምሩ |
| `src/labels/settings.js:48` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Settings — labels | Tied to this device. No payment is taken. | ከዚህ ስልክ ጋር የተያያዘ ነው። ምንም ክፍያ አይጠየቅም። |
| `src/labels/shared.js:16` | [VERIFIED] | `locale-object` | Shared labels | birr | ብር |
| `src/labels/transactions.js:12` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Transactions — labels | + Sale | + ሽያጭ |
| `src/labels/transactions.js:13` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Transactions — labels | − Expense | − ወጪ |
| `src/labels/transactions.js:14` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Transactions — labels | ↻ Credit | ↻ ዱቤ |
| `src/labels/transactions.js:19` | [VERIFIED] | `locale-object` | Transactions — labels | Save Credit | ዱቤ አስቀምጥ |
| `src/labels/transactions.js:20` | [VERIFIED] | `locale-object` | Transactions — labels | Save Expense | ወጪ አስቀምጥ |
| `src/labels/transactions.js:21` | [VERIFIED] | `locale-object` | Transactions — labels | Save Sale | ሽያጭ አስቀምጥ |
| `src/labels/transactions.js:25` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Transactions — labels | Save | አስቀምጥ |
| `src/labels/transactions.js:29` | [VERIFIED] | `locale-object` | Transactions — labels | e.g. Abebe... | ለምሳሌ አበበ… |
| `src/labels/transactions.js:30` | [VERIFIED] | `locale-object` | Transactions — labels | Add details... | ዝርዝሩን ይመዝቡ... |
| `src/labels/transactions.js:31` | [VERIFIED] | `locale-object` | Transactions — labels | Add details... | ዝርዝሩን ይመዝቡ... |
| `src/labels/transactions.js:34` | [VERIFIED] | `locale-object` | Transactions — labels | NAME | ስም |
| `src/labels/transactions.js:35` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Transactions — labels | Item / Service (Optional) | ዕቃ / አገልግሎት (አማራጭ) |
| `src/labels/transactions.js:39` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Transactions — labels | You can attach up to 3 photos | 3 ፎቶዎች ሙሉ በሙሉ ተያዝዋል |
| `src/labels/transactions.js:43` | [DRAFT-REVIEWED-PENDING] | `locale-object` | Transactions — labels | Cash | ጥሬ |
| `src/labels/transactions.js:44` | [VERIFIED] | `locale-object` | Transactions — labels | Credit | ዱቤ |
| `src/stores/staffStore.js:26` | [NEVER-REVIEWED] | `locale-object` | Staff | Manager | ማኔጀር |
| `src/stores/staffStore.js:27` | [NEVER-REVIEWED] | `locale-object` | Staff | Sales Staff | ሰራተኛ |
| `src/stores/staffStore.js:28` | [NEVER-REVIEWED] | `locale-object` | Staff | Auditor | ኦዲተር |
| `src/stores/staffStore.js:29` | [NEVER-REVIEWED] | `locale-object` | Staff | Trusted Staff | ተስፋ ያለው ሰራተኛ |
| `src/stores/staffStore.js:64` | [NEVER-REVIEWED] | `t-helper` | Staff | Custom | የተበጀ |
| `src/stores/staffStore.js:205` | [NEVER-REVIEWED] | `t-helper` | Staff | ✓ Updated | ✓ ተሻሽሏል |
| `src/stores/staffStore.js:208` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed | አልተሳካም |
| `src/stores/staffStore.js:219` | [NEVER-REVIEWED] | `t-helper` | Staff | Owner permissions cannot be edited | የባለቤት ፍቃዶች አይቀየርም |
| `src/stores/staffStore.js:238` | [NEVER-REVIEWED] | `t-helper` | Staff | Owner role cannot be changed | የባለቤት ሚና አይቀየርም |
| `src/stores/staffStore.js:267` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to change role | ሚና መቀየር አልተሳካም |
| `src/stores/staffStore.js:302` | [NEVER-REVIEWED] | `t-helper` | Staff | Enter at least cash or transfer amount | ቢያንስ የጥሬ ገንዘብ ወይም የዝውውር መጠን ያስገቡ |
| `src/stores/staffStore.js:311` | [NEVER-REVIEWED] | `t-helper` | Staff | Staff submitted collection | ሰራተኛ ስብስብ አስገብቷል |
| `src/stores/staffStore.js:343` | [NEVER-REVIEWED] | `t-helper` | Staff | ✓ Collection submitted | ✓ ስብስብ ተልኳል |
| `src/stores/staffStore.js:358` | [NEVER-REVIEWED] | `t-helper` | Staff | Staff submitted collection | ሰራተኛ ስብስብ አስገብቷል |
| `src/stores/staffStore.js:365` | [NEVER-REVIEWED] | `t-helper` | Staff | Failed to submit | ማስገባት አልተሳካም |
| `src/utils/reminders.js:20` | [NEVER-REVIEWED] | `locale-object` | Utils & stores | Gentle | ቀላል |
| `src/utils/reminders.js:26` | [NEVER-REVIEWED] | `locale-object` | Utils & stores | Firm | ቀጥተኛ |
| `src/utils/reminders.js:32` | [NEVER-REVIEWED] | `locale-object` | Utils & stores | Final notice | ለመጨረሻ ጊዜ |
| `src/utils/reminders.js:38` | [NEVER-REVIEWED] | `locale-object` | Utils & stores | Telegram | ቴሌግራም |
| `src/utils/reminders.js:39` | [NEVER-REVIEWED] | `locale-object` | Utils & stores | WhatsApp | ዋትስአፕ |
| `src/utils/reminders.js:41` | [NEVER-REVIEWED] | `locale-object` | Utils & stores | Call | ጥሪ |
| `src/utils/reminders.js:145` | [VERIFIED] | `inline-ternary` | Utils & stores | today | ዛሬ |
| `src/utils/shopStory.js:35` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Other | ልዩ |
| `src/utils/shopStory.js:143` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Cash not counted yet | ገንዘብ ገና አልተጠቀሰም |
| `src/utils/shopStory.js:147` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Count Cash | ገንዘብ ቅጠል |
| `src/utils/shopStory.js:154` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | less than expected | በዚህ ብዛት ያነሰ ነው |
| `src/utils/shopStory.js:154` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | more than expected | በዚህ ብዛት ተጨማሪ ነው |
| `src/utils/shopStory.js:158` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Cash does not match | ገንዘብ አይዛመድም |
| `src/utils/shopStory.js:160` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Review | 🔍 መመርመር |
| `src/utils/shopStory.js:176` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Remind | ያስታውሱ |
| `src/utils/shopStory.js:186` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Sales are lower than usual | ሽያጭ ከመደበኛው ዝቅተኛ ነው |
| `src/utils/shopStory.js:200` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | Expenses are higher than usual | ወጪ ከመደበኛው ከፍተኛ ነው |
| `src/utils/shopStory.js:224` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | No sales in this period. | በዚህ ጊዜ ምንም ሽያጭ አልነበረም |
| `src/utils/shopStory.js:284` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | 💰 Count Cash → | 💰 ገንዘብ ቆጠራ |
| `src/utils/shopStory.js:293` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | 💰 Count Cash → | 💰 ገንዘብ ቆጠራ |
| `src/utils/shopStory.js:302` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | 📋 Review | 📋 መረምር |
| `src/utils/shopStory.js:311` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | 👥 Collect → | 👥 ሰብስብ |
| `src/utils/shopStory.js:320` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | 🔔 Remind → | 🔔 አስታውስ |
| `src/utils/shopStory.js:329` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | 🛒 Record Sale → | 🛒 ሽያጭ መዝግብ |
| `src/utils/shopStory.js:337` | [NEVER-REVIEWED] | `inline-ternary` | Reports & story | 📒 View Details | 📒 ዝርዝር ይመልከቱ |

## 6. What the reviewer needs to decide

Ordered by blast radius, not by effort.

| Priority | Work | Why |
| --- | --- | --- |
| 1 | Re-derive the 0 broken strings in section 3 | Shipped UI shows non-Amharic to every Amharic user who signs in. The password surface alone is on the login path. |
| 2 | Ratify the 99 label entries in section 4 | They are byte-locked by tests, so changing wording is a deliberate act with test fallout. |
| 3 | Settle terminology across the 1086 inline pairs | The same English word is translated several different ways in different screens. This is the drift that only a human can settle. |
| 4 | Give the 608 Amharic-only strings an English anchor | No sibling means no review is possible. Either add the EN half or accept these as translator-owned copy. |
| 5 | Decide register: Latin vs Ethiopic numerals in Amharic copy | Already an open question in `R2-LABELS-DRAFT.md` for the unsynced-records block. It is not isolated to that block. |

## 7. Guard rails already in place

| Check | Command | What it protects |
| --- | --- | --- |
| Script guard | `pnpm --filter gebya lint:i18n` | `check-i18n-chars.mjs` fails the build on any character outside ASCII + Ethiopic. This catches foreign-script slips (Bengali, Cyrillic, CJK) but **not** wrong Amharic, which is why this packet exists. |
| Label byte-identity | `tests/labels-*.spec.ts` | Freezes the exact bytes in `src/labels/*` so extraction cannot silently reword copy. |
| Design regression | `tests/design-regression-smoke.spec.ts` | Snapshot-level UI coverage. |

---

_Generated by `scripts/audit/build.cjs`. Reproduce with `node scripts/audit/build.cjs`._
