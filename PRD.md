# Product Requirements Document: RovaSocial

**Product:** RovaSocial  
**Organization:** RovaWare Technologies  
**Document status:** MVP specification  
**Target submission:** 31 December 2026  
**Version:** 1.0

## 1. Product summary

RovaSocial is a responsive social media management prototype that gives a user one place to prepare content, organize a publishing calendar, review account status, and explore social performance and conversations. The prototype covers Instagram, Facebook, X, YouTube, and WhatsApp in its interface.

The deadline MVP prioritizes a complete, demonstrable in-app workflow. Drafts, media selection, and scheduled items should work inside the product. Analytics and inbox content may use clearly identified demo data. Publishing to real social accounts is optional and must only be represented as live when an official API integration has been configured and verified.

## 2. Problem and opportunity

Managing content across multiple social platforms requires switching between services and keeping track of different publishing times and performance data. RovaSocial provides a centralized workspace to plan content and see the status of supported accounts.

## 3. Goals

- Deliver a polished, responsive prototype by the assignment deadline.
- Provide a coherent workspace for the five requested platforms.
- Make the main content workflow usable: create, save, schedule, and review a post.
- Provide calendar, account, inbox, and analytics screens.
- Support light and dark themes using the Stitch concepts as visual references.
- Clearly distinguish real platform data from sample/demo data.
- Publish the source in a GitHub repository and deploy a live demo.

## 4. Non-goals for the deadline MVP

- Production-grade integrations with every platform.
- Guaranteeing delivery or publication to third-party services without confirmed API access.
- A full team collaboration, billing, approval, or enterprise permission system.
- Ad campaign management, social listening, or advanced reporting exports.
- Claiming that demo conversations or metrics came from real accounts.

## 5. Users and primary use case

**Primary user:** A social media manager or small-business team member at RovaWare Technologies.

**Primary journey:** Sign in or open the demo, review the dashboard, create a post with media, select target accounts, save it as a draft or schedule it, then find it in Content and Calendar. The user can inspect sample analytics and inbox content, with clear demo labels.

## 6. MVP scope and requirements

### 6.1 Application shell and navigation

- Provide a consistent sidebar navigation on desktop and a compact menu on mobile.
- Include Overview, Accounts, Content, Calendar, Inbox, Analytics, Media Library, and Settings.
- Show workspace name, user profile, and a prominent Create post action.
- Provide loading, empty, error, and disconnected states where relevant.

### 6.2 Dashboard

- Show overview cards for connected accounts, scheduled posts, engagement, and followers.
- Show an engagement trend chart, upcoming posts, account connection status, and recent activity.
- Mark sample metrics with a visible **Demo data** label.
- Link dashboard items to their related pages.

### 6.3 Accounts

- List Instagram, Facebook, X, YouTube, and WhatsApp.
- Show account name when available, connection state, and an appropriate Connect or Manage action.
- Support states: Not connected, Connected, Demo, Needs attention, and Connection expired.
- Do not display a platform as connected unless a real connection has been verified.
- Explain that real publishing and messaging depend on platform API access and permissions.

### 6.4 Create post and drafts

- Allow the user to enter post text and select one or more target accounts.
- Allow image/video selection or upload if media storage is configured.
- Provide a platform preview area and show platform-specific validation messages where implemented.
- Allow saving and reopening a draft.
- Provide Save draft, Schedule, and Publish now actions; unsupported real publishing must be clearly identified as unavailable or demo-only.
- Store a separate status for each selected target so partial outcomes can be represented later.

### 6.5 Content management

- Provide All, Drafts, Scheduled, Published, and Failed views or filters.
- Display post text/title, media thumbnail where available, targets, time, and status.
- Allow editing drafts, rescheduling/canceling scheduled items, and deleting items from the prototype.
- Show publishing outcomes accurately; in-app scheduled/demo completion must not be described as a real social post.

### 6.6 Calendar

- Provide a monthly calendar with navigation between months.
- Show scheduled in-app posts on their selected dates, with target platform indicators and status.
- Allow opening a calendar item to inspect it and provide a path to create a post.
- Display times consistently in the configured timezone; default timezone is Asia/Kolkata for the assignment demo.

### 6.7 Inbox

- Provide a two-panel conversation view with conversation list, selected thread, and reply composer.
- Include Messages and Comments views where represented by the UI.
- Demo conversations must carry a visible **Demo data** label.
- Do not imply that replies are sent to a real platform unless an integration is configured and verified.

### 6.8 Analytics

- Provide date/platform filters and cards or charts for available metrics such as likes, comments, shares, views, and followers.
- Mark all sample metrics and charts as **Demo data**.
- For metrics unavailable from an integration, show an unavailable state instead of fabricating a live value.

### 6.9 Media Library

- Provide a basic view of media used or uploaded in the prototype.
- If upload storage is configured, support selecting and reusing uploaded assets.
- If storage is unavailable, allow a clear demo/placeholder state and do not imply files are durably stored.

### 6.10 Settings and theme

- Provide basic profile/workspace information and a theme control.
- Support Light, Dark, and optionally System theme selection.
- Persist the user's selection locally or in their profile when authentication is implemented.
- Keep layout, interaction, and component meaning consistent across themes.

## 7. Visual and interaction design

Use the two supplied Stitch exports as references for the same product screens and shared layout. The light concept uses white surfaces and indigo accents; the dark concept uses the RovaWare palette:

- Emerald: `#0F5C45`
- White: `#FFFFFF`
- Tangerine: `#F28C28`
- Dark charcoal surfaces with readable neutral text and borders.

For the MVP, use the dark concept as the default visual direction and implement a light theme with the same component structure. Use tangerine for primary actions and highlights, emerald for brand and positive states, and platform colors only for small platform identifiers. Preserve contrast and readability in both themes. Avoid excessive glow and decoration.

## 8. Suggested technical approach

- **Frontend/app:** Next.js with TypeScript and Tailwind CSS.
- **UI:** Reusable components based on the Stitch layouts and design tokens.
- **Backend/data:** Begin with local/demo data if needed to protect the deadline; use Supabase for authentication, PostgreSQL data, and media storage if configured.
- **Charts:** A lightweight React chart library such as Recharts, or simple accessible SVG charts.
- **Deployment:** Vercel for the Next.js application.
- **Source control:** GitHub.
- **Integrations:** Official APIs only, isolated behind platform adapters and server-side routes. Keep secrets on the server and out of the repository.

The app should remain demonstrable without social API credentials. Real integrations can be added individually after the core workflow works.

## 9. Data concepts

The MVP data model should support these concepts, whether persisted locally or in a database:

- User/profile and workspace.
- Social account and connection status.
- Post/draft with text, media references, schedule time, and overall status.
- Post target with per-platform status and any external post identifier.
- Media asset metadata.
- Demo or real conversations and messages.
- Analytics snapshot with platform, metric period, source type, and fetched time.

Use an explicit source indicator such as `demo` or `platform` for inbox and analytics data so the UI can label it correctly.

## 10. Functional acceptance criteria

The MVP is ready to submit when:

1. The application starts and the main navigation opens every required screen.
2. The layout remains usable on desktop and mobile-sized screens.
3. A user can create a post, save it as a draft, reopen it, and edit it.
4. A user can schedule a post and see it in the content list and calendar at the selected time.
5. Account cards show honest connection states for all five requested platforms.
6. Demo analytics and inbox data are visibly labeled as demo.
7. Light and dark themes both render the core screens with readable text and controls.
8. No secrets or access tokens are exposed in client code or committed to GitHub.
9. README explains setup, demo behavior, limitations, and any real integrations verified.
10. A live deployment and source repository link are available for submission.

If real publishing is implemented, acceptance also requires a test with an authorized account and verification on the target platform. A UI success message alone is not proof of publication.

## 11. Delivery phases

### Phase 1 — Foundation and visual shell

Initialize the app, establish design tokens, build responsive navigation, and implement theme switching.

### Phase 2 — Dashboard and page structure

Build Dashboard, Accounts, Content, Calendar, Inbox, Analytics, Media Library, and Settings screens with consistent states.

### Phase 3 — Core content workflow

Implement post creation, draft saving, target selection, media handling if available, and content list actions.

### Phase 4 — Scheduling and calendar

Implement timezone-aware in-app scheduling and calendar views. Clearly label the result as app scheduling unless a real publisher is connected.

### Phase 5 — Demo data and optional API

Populate demo analytics/inbox and, only if access is already ready, integrate and verify one platform flow.

### Phase 6 — Review, deployment, and submission

Review responsive behavior, fix visible issues, document setup and limitations, deploy, and prepare the GitHub and live links.

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| API approval or credentials are unavailable | Keep the core prototype functional with honest demo states; attempt one integration only when access is ready. |
| Time runs short | Prioritize create → draft/schedule → content/calendar; defer advanced inbox and real analytics. |
| Demo values are mistaken for live data | Put persistent Demo data labels on sample metrics and conversations. |
| Scheduling is mistaken for publishing | Label in-app scheduled status clearly; reserve Published for verified platform success. |
| Theme styles diverge | Use shared semantic color tokens and test every core screen in both themes. |
| Uploaded media is not persistent | State whether storage is configured; avoid claiming durable upload when it is not. |

## 13. Submission checklist

- [ ] GitHub repository is accessible and contains the source.
- [ ] Live deployment opens without requiring local setup.
- [ ] README includes setup, demo credentials/instructions if applicable, features, and limitations.
- [ ] Demo data is visibly labeled.
- [ ] Light and dark themes are available.
- [ ] Core post and scheduling journey can be demonstrated.
- [ ] Real API integrations are listed only if successfully verified.
- [ ] Final submission includes repository and deployment links.
