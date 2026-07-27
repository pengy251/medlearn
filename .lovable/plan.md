# Admin Dashboard Plan

Frontend-only admin area at `/admin`. Mock data + localStorage. No Supabase, no real uploads. Reuses MedLearn navy + cyan design language.

## Access control (mock)

- `src/lib/admin-auth.ts`: `isAdmin()` reads localStorage flag `medlearn-admin` (boolean). Dev toggle button on the unauthorized screen sets it.
- Guard component `<AdminOnly>` used in admin routes: if not signed in → redirect `/connexion`; if signed in but not admin → render "Accès non autorisé" screen with a "Activer le mode admin (mock)" dev button.

## Data (all editable mocks, no fetch)

- `src/lib/admin-data.ts`:
  - Types: `AdminUser`, `SemesterAccess {userId, semesterId, accessPlan: "none"|"qcm_only"|"full", activatedAt, activatedBy}`, `EbookAccess`, `FormationAccess`, `ActivationLogEntry`.
  - Seed ~8 users (with faculty, year, gmail, avatar url via ui-avatars, status Actif/En attente/Suspendu).
  - Seed access records + activation history.
  - Helpers: `listUsers/getUser/updateUser`, `setSemesterAccess`, `setEbookAccess`, `setFormationAccess`, `logActivation`, `listHistory(userId?)`. All persist to localStorage `medlearn:admin:*` so refresh keeps changes; falls back to seed.
- `src/lib/admin-content.ts`: draft store for added semesters/modules/sub-modules/courses/summaries/flashcards/videos/qcm sessions/qcm questions/exams/ebooks/formations. Uses localStorage; merges with existing static content so explorer shows both.
- `src/lib/admin-drafts.ts`: generic `useAutosaveDraft(key, value)` returning "Enregistré automatiquement" timestamp.

## Layout

- `src/routes/admin.tsx` layout: guard + sidebar + `<Outlet/>`. Full-width, existing navbar stays. Sidebar is fixed on desktop, collapsible on tablet, sheet drawer on mobile (reuse pattern from `DashboardSidebar`).
- `src/components/admin/AdminSidebar.tsx`: sections **Overview**, **Users**, **Content**, **System**, plus bottom (Retour à MedLearn, Déconnexion). Active item = cyan text + icon + 2px cyan left bar + subtle bg.

## Routes

Under `src/routes/`:

- `admin.tsx` — layout
- `admin.index.tsx` — Overview (stat cards + recent activity, all mock-labeled)
- `admin.utilisateurs.tsx` — users layout `<Outlet/>`
- `admin.utilisateurs.index.tsx` — searchable table (filters: all/without access/active/suspended/new; search by username/gmail/faculty) + row actions (Voir profil, Gérer accès, Suspendre/Réactiver, Activer quick-modal)
- `admin.utilisateurs.$userId.tsx` — profile: identity block, active products, three access sections (Semestres/E-books/Formations), activity history, actions
- `admin.activations.tsx` — central activation UI + full history log
- `admin.contenu.tsx` — content explorer layout `<Outlet/>` with folder-style tree + contextual "+ Ajouter" button
- `admin.contenu.index.tsx` — top level (Semestres/E-books/Formations)
- `admin.contenu.semestres.$semesterId.tsx` — modules
- `admin.contenu.semestres.$semesterId.module.$moduleId.tsx` — sub-modules + full exams
- `admin.contenu.semestres.$semesterId.module.$moduleId.sub.$submoduleId.tsx` — courses
- `admin.contenu.semestres.$semesterId.module.$moduleId.sub.$submoduleId.cours.$courseId.tsx` — course sub-items (Résumé, Flashcards, Vidéos, QCM sessions, Examens)
- `admin.contenu.ebooks.tsx`, `admin.contenu.formations.tsx`, `admin.contenu.formations.$formationId.tsx` (chapter editor)
- `admin.medias.tsx`, `admin.parametres.tsx` — simple placeholder shells

## Shared admin components (in `src/components/admin/`)

- `AdminShell.tsx`, `StatCard.tsx`, `SectionHeading.tsx`, `AdminTable.tsx`, `Badge.tsx` (Aucun accès / QCM uniquement / Accès complet / Actif / Non activé), `AccessBadge.tsx`, `UserRow.tsx`
- `QuickActivateModal.tsx` — product type → conditional fields → Confirmer
- `SemesterAccessEditor.tsx` — dropdown S1–S10 + radio plan + Activer / Modifier / Retirer (confirm modal)
- `EbookAccessEditor.tsx`, `FormationAccessEditor.tsx`
- `ActivityLogList.tsx`
- `ContextualAddButton.tsx` — dropdown whose entries depend on route params
- Form dialogs: `AddSemesterForm`, `AddModuleForm`, `AddSubmoduleForm`, `AddCourseForm`, `AddSummaryForm` (drag-drop area, no real upload), `AddFlashcardsForm` (manual list + CSV/XLSX preview table), `AddVideoForm` (drag reorder), `AddQcmSessionForm`, `AddQcmQuestionForm` (dynamic propositions A–E, correct marking, proof upload placeholder, "Enregistrer et suivante"), `AddExamForm`, `AddEbookForm`, `AddFormationForm` + formation chapter editor with dnd via `@dnd-kit/sortable` (already in deps if present, else simple up/down arrows).
- Every item card supports Edit / Duplicate / Hide / Publish / Move / Delete (confirm) / "Prévisualiser comme étudiant" (opens the public route in new tab).
- Autosave badge component reads `useAutosaveDraft`.

## Responsive & a11y

- Tables collapse to card lists <768px.
- Sidebar → sheet drawer on mobile (Radix Dialog).
- All modals: focus trap via Radix Dialog, Escape closes, visible focus rings, labeled inputs.
- Status/access conveyed via text + icon, not color alone.

## Out of scope

No Supabase, no backend, no payments, no real file storage, no changes to existing student routes/design.
