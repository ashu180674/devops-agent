# DevOps Job Desk

Open chrome://extensions in desktop Chrome, enable Developer mode, click Load unpacked and select the devops-agent folder. Click the extension icon and try the fictional example. No Google setup is needed to search or draft.

Enter your name and one specific achievement per line. Use this format with your own facts.

    Kubernetes,Helm | I added rollback checks to our Helm releases after tracing a failed deployment to a missing readiness probe.

Use only technologies you actually used in each story. Separate board IDs and locations with commas. A Greenhouse board ID is the slug after job-boards.greenhouse.io/ in a public board URL. Blank location searches worldwide. Remote can still have country restrictions.

Save and scan fetches public listings on demand. Ranking counts distinct matching tags anywhere in the description or title. The highest overlap sentence wins, with earlier lines winning ties. Review requirements, seniority, dates and eligibility yourself. The scan replaces displayed drafts including manual entries. Copy edits before rescanning. Use the employer link for forms and mark applied after confirmation. For LinkedIn, paste a listing manually and edit the referral note before contacting someone.

## Optional Gmail delivery

1. Copy the installed extension ID from chrome://extensions. In Google Cloud enable Gmail API, configure OAuth consent and add your Gmail as a test user if in external testing mode. Create a Chrome Extension OAuth client with that ID. See [Chrome identity setup](https://developer.chrome.com/docs/extensions/how-to/integrate/oauth).
2. Add this top-level property inside manifest.json before the permissions line, replacing the placeholder with the client ID. No client secret or password is needed.

       "oauth2":{"client_id":"YOUR_ID.apps.googleusercontent.com","scopes":["https://www.googleapis.com/auth/gmail.send"]},

3. Reload the extension and reopen the desk. Use the intended signed-in Chrome profile. Check the account during authorization. Select a PDF up to 8 MB. Enter only an employer-provided application address and review the subject, message and attachment. Confirming Send triggers real delivery. Check Gmail Sent before treating it as received. The extension cannot read replies.
4. History is local to this extension and Chrome profile. Duplicate protection uses board plus posting ID, or URL for manual entries. Different links or entry methods can duplicate a job. On uncertain network failure, check Sent before clearing the corresponding job key in extension DevTools local storage. Clearing data loses history. Name, preferences and stories are stored locally without extra encryption. PDF selection lasts for the tab session.

Run node test.cjs for offline checks. Optional arguments are saved Greenhouse jobs JSON files.
