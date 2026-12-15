# Play Data safety decision map

Status: decision-ready mapping for Product Owner review, 9 December 2026. Nothing here is entered in Play Console. The website privacy and deletion pages are publication candidates. They are not in force. Account deletion is not activated. Anonymization V1 is inactive. Dataset A and Dataset B are not approved for retention.

The controller on the privacy pages is Eine Labs Oy, business ID 3632515-7, registered address Jollaksentie 69 B, 00850 Helsinki, Finland. The public contact is `support@einelabs.com`. Eine Labs Oy has not appointed a data protection officer. The in-app screen `app/(tabs)/lisatiedot.tsx` still shows `support@einelabs.fi` and says the final notice is not confirmed. That older address is not operational. Changing the app string is a separate app change and is not part of the website pull request.

Google's Data safety form treats a transfer to a service provider that processes data on the developer's behalf as collection, not as sharing. Microsoft (Entra and Azure) and Expo are used that way. This map does not mark those transfers as "Shared". Counsel still needs to confirm that reading for Expo, because an update check sends request metadata under Expo's terms.

## Answers supported by current evidence

| Play question | Answer supported now | Evidence |
| --- | --- | --- |
| Does the app collect or share any required user data types? | Yes, collected. Not shared with an advertising or data-selling third party. | Sign-in, account identifiers, and, when the relevant service is enabled, nutrition and wellbeing data. No ad SDK is used for the pilot. |
| Account creation | Email one-time code. Play category "Username and other authentication". | Approved onboarding model: Microsoft Entra External ID. |
| Email address | Collected, required for sign-in, account management and app functionality, not ephemeral. | The person types the address into the sign-in service. Eine's own database stores a provider subject. Whether that database also stores the email is still unverified. Do not answer that finer point until it is checked. |
| User IDs and device or other IDs | Collected, required, app functionality. Device IDs also for fraud prevention, security and compliance (installation binding). Not the advertising ID. | Internal account identifier and installation identifier. |
| Health info, wellbeing | Collected only when the user supplies it. Optional. App functionality. | Body weight over time, wellbeing ratings, consent record, optional height. Cloud upload needs consent version 1.1 and an enabled wellbeing service. |
| Nutrition as health info | Declare meals, saved meals, recipes and derived nutrition results as Health info when cloud sync can carry them. Optional for an ordinary install, because an ordinary release build keeps core cloud transfer closed unless the account is admitted. | Website policy describes the same boundary. Google has no separate nutrition type. |
| Other user-generated content | Collected when the user writes custom wellbeing names or free text. Optional. App functionality. | Wellbeing consent scope. |
| Location, financial info, contacts, photos, audio, files, calendar, messages, web browsing | No. | SDK 54 baseline removed those modules and declares no runtime permission. |
| Families policy | No. The app is not directed at children. | The website draft sets no age limit. Do not answer an age gate from the website. |
| Independent security review | No. | The website says the same. |
| Encryption in transit | Designed as HTTPS to the backend, the sign-in service and the update service. | Do not tick "all user data encrypted in transit: Yes" until a cleartext exception in the merged manifest is ruled out. The website does not claim encryption at rest as a legal commitment. |
| Purposes | App functionality for the service the person uses. Product development stays inside the approved contract: defect detection, non-medical nutrition features, food-database coverage, and, under consent 1.1, personalized-nutrition testing and anonymization-method testing. | No advertising, no sale of profiles, no insurance or employment use, no medical diagnosis, no general-purpose AI training without a separate contract. Ticking Play "Analytics" is still a Product Owner confirmation, not a fact this map decides. |
| Data kept after deletion, once the process runs | Device-local data, and four small database records with no nutrition or profile content and no automatic end date today: a retired sign-in record (the sign-in provider's pseudonymous identifier and the random account id), a deletion record with the account header, a consent audit record (only if wellbeing consent was recorded) and a record that each cloud backup file existed (this record can remain after the file is deleted, matrix finding F-1). Also the support email thread, a small private operator record of completed deletions, the sign-in provider user until the operator deletes it, Azure Blob soft delete for cloud backup files (7 days), and Microsoft-managed database backups (restorable 7 days, up to 3 further days stored, so up to about 10 days). No anonymous nutrition or wellbeing history. | Matches the website deletion page and the coverage matrix DISCLOSURE FACTS DF-2 to DF-8. No end dates are decided, and the proposed periods in DF-9 are not published. Retained records are pseudonymous and must not be called anonymous. |
| Anonymized product-development dataset | Do not declare one as collected or retained. | Not approved and not operating. |
| Website | Not an app data type. This site has no analytics cookie and no tracking script. | Do not add GitHub Pages to the app form. |

## Answers that depend on activation

| Play question | Answer while deletion is off | Answer after activation and verification |
| --- | --- | --- |
| Do you provide a way for users to request that their data is deleted? | No. | Yes, only after the migrations are applied, the backend and app switches are on, and a rehearsal has verified completion. |
| Account deletion URL | Leave empty. Do not submit a URL that is not yet merged to `main`. | The public page (`/delete-account/`), once the publication pull request is merged and the URL is reachable over HTTPS without a login. |
| In-app deletion path | Built and switched off. The app says deletion is not yet available in this version. | Settings, Manage account, Deletion request, plus the web page. |

Publishing the website draft does not change the "No".

## Answers that need Product Owner confirmation

- Whether meals are declared under Health info. The recommendation is yes. The core service is still the contractual model, with no extra special-category consent. That product decision does not choose Google's form label.
- Whether product-development use is ticked as Analytics. The recommendation is to tick it only for data that is actually used to develop the product, and to explain that it is the person's own data, not an advertising audience.
- Whether Expo update metadata is left as service-provider request data or declared as Diagnostics.
- The special-category uncertainty is acknowledged and is not resolved. It does not add a Play data type. It does mean the Health info row should not be narrowed by claiming nutrition can never be health data.
- Age limit and whether the pilot is human-subjects research for the Health apps declaration. Both remain open. The website does not decide them.

## Inconsistencies with the website policy

- The website contact is `support@einelabs.com`. The app still shows `support@einelabs.fi`. Fix the app string before external participants rely on it.
- The website deletion pages have a `before` and an `after` publication state (see `README.md`). Play must say deletion is not offered until backend deletion is activated and verified, the pages are merged and reachable, and, for the in-app path, the app build that offers it is available.
- The website states the contractual model for the core service and consent 1.1 for wellbeing. The in-app notice still says no privacy notice is in force and does not link a URL. Add the link only after the approved URL is published.
- Core-account retention and the audit-record retention periods are still unset. The form does not ask for them. The policy must keep saying that no end date has been decided. The processing times (7, 14 and 30 days) are decided and are identical on the website pages.
- Country, language and time zone were listed in the earlier draft as possible profile fields. Confirm each field against the profile that actually syncs before ticking "Other personal info". The approved profile description used here is birth year, sex, optional height and optional initial weight.
