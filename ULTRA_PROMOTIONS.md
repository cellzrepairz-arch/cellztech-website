# Updating CellzTech's Ultra Mobile offers

The 2027 homepage can launch with no new activation offer. The purple banner links to Ultra Mobile plan help, SIM and eSIM options and number transfers. The current seasonal schedule uses Chicago time.

| Date | What visitors see |
| --- | --- |
| Through December 31, 2026 | The existing December activation offers and repair coupon signup remain eligible under their own terms. |
| January 1–10, 2027 | The homepage shows a New Year greeting and the Ultra Mobile banner. |
| January 11 onward | The usual Chicago repair headline and Ultra Mobile banner remain. |
| Through January 31, 2027 | Eligible 2025 holiday customers can check the separate renewal offer on the Ultra Mobile page. |
| February 1 onward | The renewal table closes. General Ultra Mobile help stays available. |

These changes run in the new build after it has been deployed to production. Opening a draft pull request does not replace the live site. Older offer links fall back to a plan inquiry.

## When the next dealer bulletin arrives

1. Confirm the **customer-facing in-store offer** for this location. Check the dates, eligibility, data allowance, duration, actual upfront amount, monthly equivalent, taxes and fees, renewal rate and any port-in or stacking rules. Keep dealer compensation and confidential documents out of the repository.
2. Edit [shared/ultra-promos.json](shared/ultra-promos.json). Each item in the offers array represents one approved promotion. Give it a fresh lowercase ID. Dates use YYYY-MM-DD and include the full last day in Chicago. Place the most important offer first. The first active entry appears on the homepage, and all active entries appear on the Ultra Mobile page and in the inquiry form.
3. Provide the same offer in English, Polish, Spanish and Ukrainian. Put important eligibility limits and the actual upfront cost in the short summary so the homepage is clear. Include the full conditions in the terms. Use ordinary text only. This schedule ships with the website, so every entry must already be cleared for public disclosure, including future offers.
4. Run `npm test` and `npm run build`. Review the preview on mobile and desktop in all four languages. Follow the banner to the offer and its inquiry form. Confirm the dates and pricing against the public terms. Publish the updated build before the start date. No new deployment is needed when that published entry expires.
5. Leave the array empty when there is no approved deal. Never extend a legacy holiday deadline to add an unrelated promotion. The December coupon, old plan selectors and January renewal campaign have separate rules.

### Entry format

The following placeholder illustrates the fields. Replace every placeholder before publishing. The build checks IDs, dates, fields and translations. The site cannot determine whether the carrier has approved the terms.

```json
{
  "offers": [
    {
      "id": "unique-campaign-id",
      "startsOn": "YYYY-MM-DD",
      "endsOn": "YYYY-MM-DD",
      "copy": {
        "en": { "title": "Offer name", "details": "Who qualifies and what they pay", "terms": "Full conditions" },
        "pl": { "title": "Nazwa oferty", "details": "Dla kogo i za ile", "terms": "Pełne warunki" },
        "es": { "title": "Nombre de la oferta", "details": "Requisitos y precio", "terms": "Condiciones completas" },
        "uk": { "title": "Назва пропозиції", "details": "Для кого та за якою ціною", "terms": "Повні умови" }
      }
    }
  ]
}
```

The website creates inquiries only. Staff confirm the customer's eligibility and final price. The server checks the offer ID and date again at submission, then uses the approved copy for the plan name and summary. If the offer requires an interactive calculator or different signup fields, review those separately.
