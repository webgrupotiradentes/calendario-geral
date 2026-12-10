# Project architecture
- Keep the existing calendar data hooks and service connection when changing presentation; redesigns must preserve real events and CRUD flows.
- Define shared appearance and motion in the global CSS tokens, and use the shared Button for interactive controls; this keeps all calendar and administration screens consistent.
- Use Header as the responsive workspace navigation, with a fixed desktop sidebar and a mobile top bar; pages with Header use workspace-page to reserve its space.
