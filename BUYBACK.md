# Buyback estimates

Customers use the Buyback page to select a model, its carrier status, storage and condition. The price is a preliminary estimate. Staff inspect the phone and confirm ownership and eligibility in store.

## Reviewing prices

1. Review current store offers in private. This repository is public. Only publish the amounts a seller may see. Keep supplier sheets, credentials, margin calculations and customer records out of the repository.
2. Check the model, capacity and carrier. In `shared/buyback-models.json`, `any` means the same price applies across capacities. A variant other than `unlocked` means a locked phone. Some models require a specific color.
3. Prepare a private JSON object with `reviewedAt` and `prices`. The keys in `prices` use `model.variant.capacity` as listed in the catalog. Set each row to five whole-dollar amounts in the following order. Use `null` for an unavailable, ambiguous or conflicting amount.

   | Position | Condition |
   | --- | --- |
   | 1 | Excellent |
   | 2 | Good |
   | 3 | Heavy wear |
   | 4 | Cracked front glass only |
   | 5 | Screen problems, still testable |

4. Check all variants. A lower grade may never exceed a better grade. After a full review, set `reviewedAt` to the actual review time with its UTC offset. The server stops showing numbers seven days later. It still offers shop contact when price review is due or the phone has other issues.
5. Use `readReview` in `lib/buyback.js` to validate the private JSON. It returns null on any error. Run `npm test` and `npm run build`. Test on mobile and desktop with a private local review.
6. Set the validated single-line JSON as the production-only Secret `CELLZTECH_BUYBACK_OFFERS` on the shop project. Redeploy after saving. Confirm the existing shop rate limit service is configured. Never add a browser-visible prefix. Verify an instant estimate, an uncertain carrier and a damaged phone. Without a current and complete review the calculator offers a shop check instead of a number.

## Contact

Estimates do not require contact details. Text messages open in the customer's messaging app. The separate callback form uses the existing shop email and rate limiting configuration with customer consent. The server confirms the amount again on submission. Previews disable the callback form. The calculator has no POS write access.
