## PWA Smoke Checklist

Copy this block into your PR/MR description:

```md
## PWA Smoke Checklist

- [ ] **SW registration:** service worker is `activated` in browser DevTools, no runtime errors.
- [ ] **Install UX (Android/Desktop):** install prompt appears and app installs successfully.
- [ ] **Install UX (iOS):** "Share -> Add to Home Screen" guidance is visible when native prompt is unavailable.
- [ ] **Offline shell:** previously visited pages open offline; unknown route shows offline fallback.
- [ ] **Offline queue:** in offline mode, add/remove sets updates UI immediately and increments pending sync count.
- [ ] **Reconnect sync:** after network restore, status transitions `syncing -> synced`, pending count becomes `0`.
- [ ] **No duplicate submissions:** repeated reconnect/sync does not create duplicate workout sets.
- [ ] **Update flow:** "New version available" banner appears after new build and `Update` applies latest version.
- [ ] **Cache safety:** auth/token/login/refresh responses are not cached by service worker runtime rules.
- [ ] **Mutation safety:** `POST/PATCH/DELETE` are never cached by service worker runtime rules.
```
