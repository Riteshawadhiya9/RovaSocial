# RovaSocial Architecture

**Product:** RovaSocial  
**Organization:** RovaWare Technologies  
**Status:** MVP / prototype architecture  
**Related document:** [PRD.md](./PRD.md)

## 1. Architecture goals

RovaSocial should be quick to build, easy to demonstrate without social API credentials, and structured so official integrations can be added later without rewriting the UI.

The MVP uses one web application. Its first reliable workflow is creating a post, saving a draft, scheduling it inside the app, and viewing it in Content and Calendar. Analytics and inbox features can use explicitly labeled demo data. Real publishing and messaging are optional integrations and must report their actual status.

## 2. High-level system

```mermaid
flowchart TD
    User["User's browser"] --> UI["React + Vite frontend"]
    UI --> Actions["Express REST API"]
    Actions --> Data["Data access layer"]
    Data --> Store["Demo store or MongoDB Atlas"]
    Actions --> Files["Cloudinary or local demo uploads"]
    Actions --> Adapters["Platform adapter interface"]
    Adapters --> Providers["Official social APIs, when configured"]
    Worker["Scheduled job runner, optional"] --> Actions
```

### Main parts

- **Browser UI:** Renders the dashboard, forms, calendar, inbox, analytics, and theme controls.
- **Express server layer:** Validates requests, applies user access checks, handles persistence, uploads, and platform calls.
- **Data access layer:** Gives the application one interface for demo/local data or Supabase-backed data.
- **Platform adapters:** Isolate each social network's API behavior and capability limits.
- **Scheduled job runner:** Optional for the prototype. A real publisher needs a reliable server-side job process; a browser timer is not sufficient.

## 3. Suggested stack

| Area | MVP choice | Responsibility |
|---|---|---|
| Frontend | React + Vite (JavaScript) | Dashboard pages and client interactions |
| Backend | Node.js + Express | REST API, validation, and server-side provider calls |
| Styling | Tailwind CSS with semantic CSS variables | Responsive layout and themes |
| UI components | Shared app components, optionally shadcn/ui | Navigation, cards, forms, dialogs, and tables |
| Validation | Zod | Validate form and server inputs |
| Persistence | Demo data first; MongoDB Atlas + Mongoose if configured | Posts, account metadata, and user settings |
| Authentication | JWT + bcrypt, if authentication is in MVP scope | Sign-in and user identity |
| File storage | Cloudinary if configured; local demo handling otherwise | Image/video assets |
| Charts | Recharts or accessible SVG | Analytics visualization |
| Hosting | Vercel (frontend) and Render (API), or a suitable single host | Live application deployment |
| Source control | GitHub | Version history and submission repository |

The project should keep the persistence interface independent of the selected backend so the demo can run before external service setup is complete.

## 4. Application structure

Suggested structure (adapt to the initialized repository rather than forcing these names):

```text
src/
  app/
    (auth)/
      sign-in/
      sign-up/
    (dashboard)/
      layout.tsx
      page.tsx                 # Overview
      accounts/page.tsx
      content/page.tsx
      content/new/page.tsx
      content/[postId]/page.tsx
      calendar/page.tsx
      inbox/page.tsx
      analytics/page.tsx
      media/page.tsx
      settings/page.tsx
    api/
      posts/
      media/
      integrations/
      webhooks/                # Only for configured providers
  components/
    app-shell/
    navigation/
    posts/
    calendar/
    inbox/
    analytics/
    accounts/
    theme/
    ui/
  features/
    posts/
    accounts/
    analytics/
    inbox/
  lib/
    auth/
    data/
    validation/
    storage/
    integrations/
    time/
  styles/
  types/
docs/
  PRD.md
  ARCHITECTURE.md
```

Keep provider SDK calls out of page components. UI components should call application actions or typed API endpoints; those server-side functions use the data layer and provider adapters.

## 5. Core request and data flows

### 5.1 Create and save a draft

```mermaid
sequenceDiagram
    actor User
    participant UI as Post editor
    participant Server as Express API
    participant Data as Data adapter
    User->>UI: Enter text, choose targets, save draft
    UI->>Server: Submit validated draft
    Server->>Data: Create post and target records
    Data-->>Server: Saved post
    Server-->>UI: Return post and draft status
    UI-->>User: Show saved draft
```

### 5.2 In-app scheduling

1. The user selects a local date/time and timezone.
2. The server validates that the time is acceptable and stores a normalized UTC timestamp plus the selected timezone.
3. Content and Calendar read the stored schedule and display it in the workspace timezone.
4. In prototype mode, the post remains an in-app scheduled item. Do not mark it as published to a social platform.
5. If a real publisher is later configured, a server-side job claims due targets, calls the matching provider adapter, and records the response separately for each target.

For real publishing, use a durable scheduled job service or a database-backed queue with safe claiming and retries. Do not rely on a browser tab or an unverified serverless timer to publish content.

### 5.3 Optional real platform publishing

```mermaid
sequenceDiagram
    participant Job as Scheduler/worker
    participant App as Publishing service
    participant Adapter as Platform adapter
    participant API as Official platform API
    Job->>App: Claim due target
    App->>Adapter: Publish validated content
    Adapter->>API: Authorized request
    API-->>Adapter: Result or error
    Adapter-->>App: Normalized result
    App-->>Job: Save target status and attempt
```

Each account target must have its own outcome. A success on one platform does not mean all targets succeeded. Record external IDs and links only when returned by the provider.

## 6. Data model

This is a logical model; the exact database schema can be reduced for a local prototype.

### `profiles`

- `id` (user ID)
- `display_name`
- `avatar_url` (optional)
- `timezone` (default `Asia/Kolkata` for the assignment demo)
- `theme_preference` (`light`, `dark`, or `system`)
- created/updated timestamps

### `workspaces`

- `id`
- `name`
- `owner_user_id`
- created/updated timestamps

### `workspace_members` (optional for MVP)

- `workspace_id`
- `user_id`
- `role`

### `social_accounts`

- `id`
- `workspace_id`
- `platform` (`instagram`, `facebook`, `x`, `youtube`, `whatsapp`)
- `external_account_id` (nullable)
- `display_name` (nullable)
- `connection_status` (`demo`, `not_connected`, `connected`, `needs_attention`, `expired`)
- `capabilities` (structured list of supported operations)
- `token_reference` (server-only reference; never expose raw credentials to the browser)
- `last_synced_at` (nullable)
- created/updated timestamps

### `posts`

- `id`
- `workspace_id`
- `author_user_id`
- `body`
- `title` (nullable; useful for video platforms)
- `status` (`draft`, `scheduled`, `processing`, `published`, `partial`, `failed`, `canceled`)
- `scheduled_at_utc` (nullable)
- `scheduled_timezone` (nullable)
- `source_mode` (`prototype` or `platform`)
- created/updated timestamps

### `post_targets`

- `id`
- `post_id`
- `social_account_id`
- `status` (`pending`, `scheduled`, `publishing`, `published`, `failed`, `unsupported`, `canceled`)
- `external_post_id` (nullable)
- `external_url` (nullable)
- `last_error_code` and safe `last_error_message` (nullable)
- `published_at` (nullable)

### `media_assets`

- `id`
- `workspace_id`
- `storage_key` or demo asset reference
- `media_type` (`image` or `video`)
- `mime_type`
- `size_bytes`
- `alt_text` (optional)
- created timestamp

### `post_media`

- `post_id`
- `media_asset_id`
- `position`

### `publish_attempts` (for real integrations)

- `id`
- `post_target_id`
- `attempt_number`
- `started_at`
- `finished_at`
- `result` (`success`, `failure`, `unknown`)
- provider request/correlation ID (nullable)
- sanitized error details (nullable)

### `conversations`, `messages`, and `comments`

Store these only when needed. Every record must reference a workspace and account, and include a `source_mode` (`demo` or `platform`) so the interface can label sample content.

### `analytics_snapshots`

- `id`
- `workspace_id`
- `social_account_id`
- `period_start` and `period_end`
- `metric_key`
- `metric_value`
- `source_mode` (`demo` or `platform`)
- `fetched_at`

Preserve the metric name and source platform. Do not merge metrics with different platform definitions into a misleading total.

## 7. Platform adapter boundary

Use a shared interface so application logic can ask what a provider supports and request an operation without embedding provider-specific behavior in the UI.

Conceptual interface:

```ts
type Platform = "instagram" | "facebook" | "x" | "youtube" | "whatsapp";

interface PlatformAdapter {
  platform: Platform;
  getCapabilities(accountId: string): Promise<PlatformCapabilities>;
  publish?(input: PublishInput): Promise<PublishResult>;
  fetchAnalytics?(input: AnalyticsQuery): Promise<AnalyticsResult>;
  fetchInbox?(input: InboxQuery): Promise<InboxResult>;
  reply?(input: ReplyInput): Promise<ReplyResult>;
}
```

Adapters should return normalized results and safe errors. Provider-specific permission names and payloads stay inside the adapter. Capabilities should be explicit because publishing, comments, messages, and metrics differ by platform, account type, and approval state.

For the initial prototype, provide a `DemoPlatformAdapter` that returns clearly labeled sample data and does not claim to publish externally.

## 8. Light and dark themes

Use semantic CSS variables instead of hardcoding colors in each component. Example token groups:

```css
:root {
  color-scheme: light;
  --background: #f7f8fa;
  --surface: #ffffff;
  --surface-raised: #ffffff;
  --text: #16181d;
  --text-muted: #626873;
  --border: #e1e4e8;
  --brand-emerald: #0f5c45;
  --brand-tangerine: #f28c28;
}

[data-theme="dark"] {
  color-scheme: dark;
  --background: #111214;
  --surface: #18191c;
  --surface-raised: #1f2125;
  --text: #ffffff;
  --text-muted: #9e9fa4;
  --border: #2e3138;
  --brand-emerald: #0f5c45;
  --brand-tangerine: #f28c28;
}
```

Store the user's preference in local storage for a no-auth prototype, or in `profiles.theme_preference` when authentication is enabled. Apply the theme before rendering the main page where practical to avoid a flash. Check contrast for text, focus rings, badges, and chart lines in both modes.

## 9. Security and privacy

- Keep social access tokens and secrets server-side; never send them to client components.
- Use environment variables for credentials and keep `.env*` secrets out of Git.
- Validate and authorize every server-side action against the active user/workspace.
- Enforce user/workspace authorization in every Express route and MongoDB query.
- Validate media MIME type and size on the server as well as in the UI.
- Use signed/private storage URLs when media should not be public.
- Verify webhook signatures before accepting provider events.
- Sanitize provider errors before displaying or storing them.
- Support account disconnection and token revocation when a real provider is added.
- Store only the data necessary for the feature and respect provider retention requirements.

## 10. Error handling and status rules

- **Demo:** UI-only or seeded behavior; label it as demo.
- **Scheduled:** Saved for an in-app time; does not mean a platform accepted it.
- **Publishing:** A real provider request is in progress.
- **Published:** Provider returned success and the result was persisted.
- **Partial:** At least one target succeeded and at least one failed.
- **Failed:** Provider or application rejected the attempt; show a useful, sanitized reason.
- **Unknown:** Request outcome cannot be established; avoid blind retries that could create duplicate posts.

Show a clear error on the affected target and preserve successful results on other targets.

## 11. Deployment and environment configuration

Keep environment variables documented in `.env.example`, with placeholders only. Likely variables:

```dotenv
VITE_API_BASE_URL=
MONGODB_URI=
JWT_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Provider secrets should be added only when a specific integration is implemented. They must not use `NEXT_PUBLIC_` names. Deploy a preview first, configure production environment variables in the hosting dashboard, then verify the live URL and core demo journey.

## 12. Observability and demo readiness

- Show connection and last-sync status on Accounts.
- Record safe application errors and publishing attempts when real providers exist.
- Include a Demo mode indicator near sample analytics and conversations.
- Use stable seeded demo data so the walkthrough is repeatable.
- Provide a reset path for demo data if the prototype is interactive.
- Document which flows were verified against real platforms in the README.

## 13. Architecture decisions for the deadline

1. **React frontend with Express API:** Matches the selected JavaScript and MongoDB stack while keeping UI and server responsibilities clear.
2. **Demo-first data boundary:** Keeps the product usable while API access is pending.
3. **Provider adapters:** Makes later integration work isolated and honest about capabilities.
4. **Separate post targets:** Supports independent success/failure per platform.
5. **Semantic theme tokens:** Allows light and dark modes without duplicating screen implementations.
6. **In-app scheduling is not external publishing:** Prevents a misleading success state in the prototype.

## 14. Implementation order

1. App shell, navigation, responsive layout, and theme tokens.
2. Dashboard, Accounts, Content, Calendar, Inbox, Analytics, Media, and Settings screens.
3. Demo data adapter and clear demo/source labels.
4. Post creation, draft persistence, and target selection.
5. In-app scheduling and calendar display.
6. MongoDB persistence, authentication, and Cloudinary storage if ready and within the deadline.
7. One real provider integration only if credentials and permissions are already available.
8. Production deployment, README, and verified feature status.
