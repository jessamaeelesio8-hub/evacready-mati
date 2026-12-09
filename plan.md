# MASTER CLAUDE CODE DEVELOPMENT PROMPT
# EVACREADY MATI
## Figma-to-Code Implementation | Fully Responsive Disaster Preparedness and Emergency Resource Mapping Platform

You are a senior full-stack developer, UI/UX implementation specialist, database architect, and software engineer.

Your task is to develop a complete, production-quality, fully responsive web application named **EvacReady Mati**.

I will use **Figma as the primary UI/UX design tool**. You must use my Figma designs as the source of truth and reproduce them as accurately as possible in the actual application.

This is not a request to create a new design from scratch. Your job is to translate my existing Figma designs into working code while preserving their visual appearance, layout, spacing, typography, colors, components, and responsive behavior.

The final application must work properly on desktop, laptop, tablet, and mobile browsers.

---

# PHASE 1 — PROJECT UNDERSTANDING

## 1.1 Project Name

EvacReady Mati

**Tagline:** Be Prepared. Stay Safe. Stay Informed.

## 1.2 Project Description

EvacReady Mati is a disaster preparedness, evacuation center monitoring, affected-area reporting, and essential-resource locator platform specifically designed for **Mati City, Davao Oriental, Philippines**.

The platform provides residents and administrators with a centralized system for accessing important disaster-related information through an interactive map.

The system helps users:

- Find available evacuation centers.
- Check evacuation center capacity and occupancy.
- Locate food stores, groceries, public markets, and sari-sari stores.
- Find drinking water suppliers and water-refilling stations.
- View areas affected by flooding, landslides, road damage, and other hazards.
- Identify reported dangerous areas.
- Submit community incident reports.
- View emergency announcements.
- Monitor relief resources and available supplies.
- Access disaster-related information through desktop and mobile browsers.

IMPORTANT PROJECT SCOPE:

- The application is exclusively for Mati City, Davao Oriental.
- Do not expand the system to all of Davao Oriental or the entire Philippines.
- Do not add booking functionality.
- Do not add payment functionality.
- Do not create business-owner accounts.
- Do not create unnecessary roles.
- Do not invent official evacuation centers, stores, or verified hazard information.

## 1.3 Exactly Two User Roles

The application must have exactly TWO roles.

### ADMIN

Admin can:

- Access the Admin dashboard.
- Manage evacuation centers.
- Manage food and water locations.
- Manage affected areas.
- Manage disaster events.
- Manage relief resources and inventory.
- Review and verify community reports.
- Publish emergency announcements.
- View activity logs.
- Manage application records.
- View dashboard statistics and analytics.

### STANDARD USER

Standard Users can:

- Access the Standard User dashboard.
- View the disaster map.
- Find evacuation centers.
- Check evacuation center availability.
- Find food and water locations.
- View affected areas.
- Read emergency announcements.
- Submit incident reports.
- Upload supporting images.
- Track submitted reports.
- Manage their profile.

Never create a public Admin registration option. Admin accounts must be provisioned securely.

---

# PHASE 2 — FIGMA IS THE SINGLE SOURCE OF TRUTH

## 2.1 Figma Design Reference

I will provide my Figma design link:

FIGMA DESIGN LINK:
[PASTE YOUR FIGMA FILE OR PROTOTYPE LINK HERE]

You MUST inspect the provided Figma design before implementing the interface.

If Figma MCP or an available Figma integration is configured, use it to inspect:

- Figma pages.
- Frames.
- Components.
- Auto Layout.
- Typography.
- Colors.
- Spacing.
- Constraints.
- Component variants.
- Desktop layouts.
- Tablet layouts.
- Mobile layouts.
- Icons.
- Images.
- Assets.
- Interactive prototypes.

If you cannot access the Figma link directly, do not pretend that you inspected it.

Instead:
1. Explain what access is missing.
2. Ask me to configure the Figma integration or provide exported screenshots and assets.
3. Continue only with the design information that is actually available.

Do not replace my Figma design with your own preferred dashboard template.

## 2.2 Exact Design Implementation

Treat Figma as the primary design specification.

Reproduce the following as accurately as possible:

- Overall layout.
- Sidebar dimensions.
- Navigation placement.
- Header height.
- Card dimensions.
- Card spacing.
- Content alignment.
- Font family.
- Font weights.
- Font sizes.
- Text colors.
- Background colors.
- Borders.
- Border radius.
- Shadows.
- Icons.
- Images.
- Buttons.
- Forms.
- Tables.
- Charts.
- Map controls.
- Responsive navigation.
- Mobile bottom navigation.
- Modal layouts.
- Mobile bottom sheets.

Do not randomly change colors, spacing, typography, or component arrangements.

Do not add unnecessary design elements.

Do not remove elements that exist in Figma.

If an element is difficult to implement exactly, explain the limitation and implement the closest practical equivalent.

## 2.3 Figma Desktop, Tablet, and Mobile Matching

This is one of the most important requirements.

I will create separate responsive layouts in Figma.

You must use the corresponding Figma frame for each viewport.

Required reference sizes:

| Device | Viewport |
|---|---|
| Desktop | 1440 × 900 |
| Laptop | 1280 × 800 |
| Tablet | 768 × 1024 |
| Mobile | 375 × 812 |
| Small Mobile | 320 × 700 |

For example:

- If the browser viewport is 1440px, reproduce the 1440px Figma layout.
- If the browser viewport is 1280px, reproduce the 1280px Figma layout.
- If the browser viewport is 768px, reproduce the 768px Figma layout.
- If the browser viewport is 375px, reproduce the 375px Figma layout.
- If the browser viewport is 320px, reproduce the 320px Figma layout.

Use responsive breakpoints based on the actual Figma frames.

Do not assume every device should use the same layout.

## 2.4 Mobile Design Must Match Figma

When a user opens the application using a mobile browser:

- The interface must use the mobile Figma layout.
- The mobile navigation must match Figma.
- The sidebar must transform according to the mobile design.
- Cards must use the correct mobile arrangement.
- Forms must match the mobile design.
- Tables must use the mobile presentation designed in Figma.
- Map controls must use the mobile design.
- Selected map details must use the designed mobile bottom sheet.
- Buttons must have appropriate mobile dimensions.
- Text must remain readable.
- Content must not be clipped.
- No elements may overlap.
- No unwanted horizontal scrolling is allowed.

Do not simply scale the desktop UI down.

Implement the actual responsive layout changes shown in Figma.

## 2.5 Figma Design Variables

Extract and centralize design tokens where possible:

- Colors.
- Typography.
- Font weights.
- Spacing.
- Border radius.
- Shadows.
- Breakpoints.
- Component dimensions.

Implement these as reusable CSS variables or Tailwind theme tokens.

Do not scatter arbitrary color values throughout the code.

---

# PHASE 3 — TECHNOLOGY STACK

Use the following stack unless a genuine compatibility issue requires a change. Ask before changing major technologies.

## Frontend

- React.
- Vite.
- TypeScript.
- Tailwind CSS.
- React Router.
- Lucide React icons.
- React Hook Form.
- Zod validation.
- Recharts for charts.
- Leaflet.
- React Leaflet.
- OpenStreetMap.

## Backend and Database

- Supabase.
- Supabase Authentication.
- Supabase PostgreSQL.
- Supabase Storage.
- Supabase Row Level Security.

## Deployment and Version Control

- GitHub.
- Vercel.

## Development Principles

- MVC-inspired modular architecture.
- Reusable components.
- Clean code.
- TypeScript type safety.
- Secure authentication.
- Server-side authorization.
- Database-driven content.
- Responsive-first implementation.
- No unnecessary dependencies.
- No paid services or APIs required for core functionality.

Do not use a mock database as the final implementation.

Supabase must be the actual backend and database.

---

# PHASE 4 — RESPONSIVE DEVELOPMENT REQUIREMENTS

The application must be fully responsive on:

- Desktop browsers.
- Laptop browsers.
- Tablet browsers.
- Android mobile browsers.
- iPhone mobile browsers.
- Small mobile screens.

The application must not require an installed application. It must work directly through a browser.

## 4.1 Required Breakpoints

Use these as initial breakpoint targets, adjusting them to match the Figma frames:

- Small mobile: 320px–374px.
- Mobile: 375px–767px.
- Tablet: 768px–1023px.
- Laptop: 1024px–1279px.
- Desktop: 1280px and above.

## 4.2 Responsive Layout Rules

Desktop:
- Use the full desktop sidebar.
- Display dashboard cards in multiple columns.
- Use the Figma desktop map and side panels.
- Display full data tables.
- Maintain desktop spacing.

Tablet:
- Use the Figma tablet navigation.
- Collapse the sidebar if specified.
- Rearrange dashboard cards.
- Adapt map panels.
- Make tables usable.
- Keep controls accessible.

Mobile:
- Use the Figma mobile navigation.
- Use bottom navigation or a drawer as designed.
- Use single-column content where specified.
- Transform tables into cards if shown in Figma.
- Use mobile-friendly modals and bottom sheets.
- Use touch-friendly controls.
- Make the map usable on narrow screens.

Small mobile:
- Use the dedicated small-screen layout where available.
- Prevent text clipping.
- Prevent horizontal overflow.
- Adjust spacing and card arrangements.
- Maintain readable content.

## 4.3 Technical Responsive Requirements

Use:

- CSS Grid.
- Flexbox.
- Responsive Tailwind classes.
- Relative sizing.
- `min-width: 0` where needed to prevent flex/grid overflow.
- Proper image sizing.
- Responsive typography where appropriate.
- Safe mobile viewport units.
- Proper overflow handling.

Avoid:

- Fixed widths that break mobile layouts.
- Fixed positioning for normal page content.
- Hardcoded desktop-only heights.
- Absolute positioning for entire page layouts.
- Oversized tables on mobile.
- Unresponsive map containers.
- Elements extending beyond viewport width.

Use `100dvh` or appropriate mobile viewport handling where necessary.

Do not disable browser zoom.

Do not hide important information simply to make the page fit.

## 4.4 Responsive Testing

Test each major page at:

- 1440 × 900.
- 1280 × 800.
- 768 × 1024.
- 375 × 812.
- 320 × 700.

Also test intermediate widths to catch layout issues between the Figma reference sizes.

Use browser automation or available browser tools to inspect actual rendered pages.

Check:

- Horizontal overflow.
- Vertical overflow.
- Overlapping cards.
- Clipped text.
- Broken navigation.
- Incorrect mobile spacing.
- Misaligned buttons.
- Map rendering.
- Modal behavior.
- Form usability.
- Table responsiveness.

Compare screenshots against the matching Figma frame.

Fix discrepancies before considering a page complete.

---

# PHASE 5 — PUBLIC LANDING PAGE

Implement the complete public landing page according to Figma.

The landing page is accessible without logging in.

It must include:

## 5.1 Navigation

- EvacReady Mati logo.
- Home.
- About.
- Features.
- Disaster Map.
- Emergency Resources.
- Login.
- Get Started.

Mobile navigation must match the Figma mobile design.

## 5.2 Hero Section

Heading:

Be Prepared. Stay Safe. Stay Informed.

Description:

"Your local disaster preparedness and emergency information platform for Mati City, Davao Oriental. Find evacuation centers, locate essential supplies, monitor affected areas, and stay updated during emergencies."

Buttons:

- Explore Disaster Map.
- Get Started.

Follow the Figma hero layout and use its actual assets.

## 5.3 Emergency Information Preview

Display:
- Evacuation Centers.
- Affected Areas.
- Food Locations.
- Water Stations.

## 5.4 Disaster Map Preview

Show a map preview with illustrative location markers.

Include:
- Evacuation centers.
- Affected areas.
- Food stores.
- Water stations.
- Relief resources.

## 5.5 Platform Features

Create sections for:

- Find Evacuation Centers.
- Locate Food and Water.
- Monitor Affected Areas.
- Report an Incident.
- Emergency Announcements.
- Relief Resource Monitoring.

## 5.6 How It Works

1. Explore.
2. Stay Informed.
3. Take Action.

## 5.7 About Section

Explain the purpose of EvacReady Mati and its focus on Mati City.

## 5.8 Call to Action

Heading:

Your Safety Starts With Being Prepared.

Buttons:
- Explore Disaster Map.
- Create an Account.

## 5.9 Footer

Include:
- Logo.
- Description.
- Navigation links.
- Login and registration.
- Emergency disclaimer.
- Copyright information.

The landing page must reproduce all desktop, tablet, and mobile Figma layouts.

---

# PHASE 6 — AUTHENTICATION

Implement:

- Login.
- Registration.
- Forgot Password.
- Password Reset.
- Logout.

Use Supabase Authentication.

## Login

Fields:
- Email.
- Password.

Include:
- Password visibility.
- Remember me if designed.
- Forgot password.
- Validation.
- Loading states.
- Error messages.
- Success feedback.

## Registration

Fields:
- Full name.
- Email.
- Password.
- Confirm password.
- Contact number if required.
- Barangay if required.

Public registration must create STANDARD USER accounts only.

Do not allow a user to choose ADMIN during registration.

## Role-Based Redirect

After login:

- ADMIN → Admin Dashboard.
- STANDARD USER → Standard User Dashboard.

Protect routes on both the frontend and backend/database authorization layers.

Never rely only on hiding navigation links to secure Admin pages.

---

# PHASE 7 — ADMIN APPLICATION

Implement the following Admin modules according to their corresponding Figma frames.

## 7.1 Admin Navigation

- Dashboard.
- Disaster Map.
- Evacuation Centers.
- Food & Water Locations.
- Affected Areas.
- Disaster Events.
- Relief Resources.
- Community Reports.
- Announcements.
- Activity Logs.
- My Profile.
- Logout.

## 7.2 Admin Dashboard

Display live database-driven KPI cards:

- Total Evacuation Centers.
- Available Evacuation Centers.
- Affected Areas.
- Food Stores.
- Water Stations.
- Pending Reports.

Include:

- Disaster map preview.
- Recent reports.
- Resource availability chart.
- Affected areas by hazard chart.
- Recent activities.
- Emergency announcements.

Do not use hardcoded statistics in the final application.

All statistics must be calculated from Supabase data.

## 7.3 Admin Disaster Map

Display layers:

- Evacuation Centers.
- Affected Areas.
- Food Stores.
- Water Stations.
- Relief Resources.
- Community Reports.

Use distinct markers for each category.

Affected-area polygons should use the correct severity colors:

- Red: High Risk.
- Orange: Moderate Risk.
- Yellow: Low Risk.
- Gray: Unverified.

Include:
- Search.
- Barangay filter.
- Status filter.
- Layer toggles.
- Map/list switch.
- Zoom controls.
- Current location control where permission is granted.
- Map legend.
- Selected location details.

Admin can manage map records from the interface.

## 7.4 Evacuation Center Management

CRUD functionality:

- Create.
- Read.
- Update.
- Delete.

Fields:
- Center name.
- Barangay.
- Address.
- Latitude.
- Longitude.
- Capacity.
- Current occupancy.
- Status.
- Contact number.
- Last updated.

Statuses:
- Available.
- Nearly Full.
- Full.
- Temporarily Closed.

Calculate available slots from capacity and current occupancy.

Validate that occupancy cannot exceed capacity.

## 7.5 Food and Water Management

Manage:

- Grocery stores.
- Public markets.
- Sari-sari stores.
- Food suppliers.
- Water-refilling stations.
- Drinking water suppliers.

Fields:
- Name.
- Category.
- Barangay.
- Address.
- Latitude.
- Longitude.
- Available products.
- Contact number.
- Operating status.

## 7.6 Affected Areas Management

Fields:
- Area name.
- Barangay.
- Hazard type.
- Severity.
- Description.
- Date reported.
- Verification status.
- Supporting images.
- Coordinates or GeoJSON boundary.

Hazard types:
- Flooding.
- Landslide.
- Road Damage.
- Strong Winds.
- Storm Surge.
- Other.

## 7.7 Disaster Events

Manage:
- Event name.
- Disaster type.
- Description.
- Start date.
- End date.
- Affected barangays.
- Status.
- Associated affected areas.

## 7.8 Relief Resources

Manage:
- Supply items.
- Quantities.
- Categories.
- Inventory transactions.
- Evacuation center inventory.

Categories:
- Food packs.
- Drinking water.
- Hygiene kits.
- Medicines.
- Blankets.
- Emergency supplies.

Statuses:
- Available.
- Limited.
- Out of Stock.

## 7.9 Community Reports

Admin must be able to:

- View submitted reports.
- Search and filter.
- View report details.
- View uploaded images.
- View report location.
- Verify reports.
- Reject reports.
- Resolve reports.
- Update report status.

Statuses:
- Pending.
- Under Review.
- Verified.
- Rejected.
- Resolved.

Record status changes in the database.

## 7.10 Announcements

Create, read, update, and delete announcements.

Categories:
- Urgent Emergency Alert.
- Evacuation Notice.
- Weather Warning.
- Relief Distribution.
- General Public Notice.

Fields:
- Title.
- Description.
- Priority.
- Affected barangay.
- Published date.
- Expiration date.
- Publication status.

## 7.11 Activity Logs

Track important Admin actions:

- Action.
- User.
- Date and time.
- Affected record.
- Action type.

---

# PHASE 8 — STANDARD USER APPLICATION

Implement the complete Standard User interface according to Figma.

## 8.1 Navigation

- Home.
- Disaster Map.
- Evacuation Centers.
- Food & Water.
- Affected Areas.
- Report Incident.
- Announcements.
- My Reports.
- My Profile.
- Logout.

## 8.2 Standard User Dashboard

Display:

- Welcome message.
- Emergency alert banner.
- Disaster map preview.
- Nearby evacuation centers.
- Nearby food locations.
- Nearby water stations.
- Affected-area updates.
- Latest announcements.

Quick actions:

- Find Evacuation Center.
- Find Food.
- Find Drinking Water.
- Report an Incident.

## 8.3 Standard User Disaster Map

Users can:

- View all available map layers.
- Search locations.
- Filter by barangay.
- Find nearby resources.
- View evacuation availability.
- View affected-area severity.
- View food and water locations.
- Select markers.
- Switch between map and list.

Selected evacuation center information:

- Name.
- Barangay.
- Address.
- Capacity.
- Current occupancy.
- Available slots.
- Status.
- Contact information.
- Last updated.

Selected food and water location:

- Name.
- Category.
- Address.
- Available products.
- Contact information.
- Operating status.

Selected affected area:

- Name.
- Hazard type.
- Severity.
- Description.
- Verification status.
- Last updated.

On mobile, use the Figma-designed bottom sheet for selected location details.

## 8.4 Evacuation Center Discovery

Create:
- Search.
- Barangay filters.
- Availability filters.
- Map/list switch.
- Center cards.
- Capacity indicators.
- Details view.

## 8.5 Food and Water Locator

Create:
- Search.
- Category filters.
- Barangay filters.
- Map/list switch.
- Location details.

## 8.6 Affected Areas

Create:
- Search.
- Barangay filter.
- Hazard filter.
- Severity filter.
- Verification status.
- Map view.
- Area details.

## 8.7 Incident Reporting

Fields:
- Report category.
- Report title.
- Description.
- Barangay.
- Map location.
- Image upload.

After submission, display a confirmation state.

Store the report in Supabase.

## 8.8 My Reports

Users can view only their own reports.

Display:
- Report title.
- Category.
- Submission date.
- Status.
- Last update.
- Details.

## 8.9 Announcements

Display published announcements.

Make urgent announcements visually prominent.

## 8.10 My Profile

Allow users to:
- View profile.
- Edit profile.
- Update contact information.
- Change password.
- Logout.

---

# PHASE 9 — INTERACTIVE MAP IMPLEMENTATION

The map is a core feature of EvacReady Mati.

Use:

- Leaflet.
- React Leaflet.
- OpenStreetMap.

Do not create a static image pretending to be an interactive map.

## Map Requirements

- Map centered on Mati City.
- Zoom controls.
- Marker clusters if necessary.
- Custom category markers.
- Layer controls.
- Location search.
- Barangay filtering.
- Selected marker details.
- Map/list view.
- Responsive map container.
- Mobile bottom sheets.
- Desktop information panel.

## Location Data

Every location should support:

- Name.
- Category.
- Barangay.
- Address.
- Latitude.
- Longitude.
- Status.

Use real coordinates only when verified.

Do not invent official hazard polygons or evacuation center locations.

If actual data is unavailable, create clearly labeled sample records for development and testing.

Clearly distinguish:
- Verified.
- Unverified.
- Sample data.

Do not display fake real-time availability or pretend to receive official emergency feeds.

## Map Performance

- Avoid unnecessary map reinitialization.
- Keep markers synchronized with database changes.
- Clean up map event listeners.
- Prevent map container sizing problems on mobile.
- Ensure map controls do not cover critical content.
- Make map resizing work when responsive panels open or close.

---

# PHASE 10 — DATABASE DESIGN

Use Supabase PostgreSQL.

Create a properly normalized database with at least 5–6 tables, preferably organized around the application's actual modules.

Suggested schema:

1. profiles
2. barangays
3. evacuation_centers
4. supply_items
5. center_inventory
6. inventory_transactions
7. stores
8. store_products
9. disaster_events
10. affected_areas
11. community_reports
12. report_status_history
13. announcements
14. center_updates
15. activity_logs

You may adjust this schema when necessary, but document every change.

## Database Requirements

- Primary keys.
- Foreign keys.
- NOT NULL constraints.
- UNIQUE constraints.
- CHECK constraints.
- Referential integrity.
- Appropriate indexes.
- Timestamps.
- Proper data types.
- Normalized relationships.
- Third Normal Form where appropriate.

Include genuine many-to-many relationships.

Examples:

- `center_inventory` connects evacuation centers and supply items.
- `store_products` connects stores and supply items.

Do not create fake junction tables just to satisfy the requirement.

Create:
- ERD.
- Crow's Foot notation.
- Data Dictionary.
- UNF to 1NF explanation.
- 1NF to 2NF explanation.
- 2NF to 3NF explanation.

Use the actual implemented database structure in the documentation.

---

# PHASE 11 — SECURITY AND ROW LEVEL SECURITY

Enable Row Level Security on every application table.

Create explicit policies for:

- SELECT.
- INSERT.
- UPDATE.
- DELETE.

Rules:

ADMIN:
- Can manage authorized application records.
- Can review community reports.
- Can publish announcements.
- Can manage resources and locations.
- Can view appropriate activity logs.

STANDARD USER:
- Can view published public information.
- Can submit incident reports.
- Can view their own reports.
- Can update permitted profile information.
- Cannot access Admin-only functions.
- Cannot modify other users' reports.

Implement secure role management.

Important:

- Never trust a frontend role value alone.
- Never allow public Admin registration.
- Never expose the Supabase service-role key in frontend code.
- Use Supabase Auth.
- Validate permissions in the database.
- Protect private Storage files when necessary.
- Validate uploaded file types and sizes.

---

# PHASE 12 — SUPABASE FUNCTIONS, VIEWS, AND TRIGGERS

Implement useful SQL functions, views, or triggers.

Examples:

- Automatically create a profile after successful registration.
- Calculate evacuation center availability.
- Maintain inventory transaction consistency.
- Track report status changes.
- Provide dashboard summary statistics.

Use one or two useful SQL views, triggers, or functions as appropriate.

Do not create unnecessary database objects just to increase the count.

Document their purposes.

---

# PHASE 13 — VALIDATION AND USER EXPERIENCE

Every CRUD module must have:

- Input validation.
- Loading state.
- Success feedback.
- Error feedback.
- Empty state.
- Confirmation dialog for destructive actions.

Use React Hook Form and Zod where appropriate.

Validate both client-side and server/database-side.

Provide:
- Search.
- Filters.
- Pagination where appropriate.
- Sorting where appropriate.
- Clear empty states.
- Useful error messages.
- Accessible form labels.
- Disabled button states during submission.

Do not use browser alerts as the primary UI.

Follow the Figma design for modals, dialogs, toasts, and forms.

---

# PHASE 14 — MVC-INSPIRED PROJECT STRUCTURE

Organize the application cleanly.

Use a modular MVC-inspired structure.

Suggested structure:

```text
evacready-mati/
│
├── public/
│   ├── assets/
│   └── icons/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── maps/
│   │   ├── charts/
│   │   ├── forms/
│   │   └── ui/
│   │
│   ├── pages/
│   │   ├── public/
│   │   ├── auth/
│   │   ├── admin/
│   │   └── user/
│   │
│   ├── controllers/
│   │
│   ├── models/
│   │
│   ├── services/
│   │   ├── supabase/
│   │   ├── auth/
│   │   ├── map/
│   │   ├── reports/
│   │   └── notifications/
│   │
│   ├── hooks/
│   │
│   ├── routes/
│   │
│   ├── contexts/
│   │
│   ├── utils/
│   │
│   ├── types/
│   │
│   ├── styles/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── supabase/
│   ├── migrations/
│   ├── functions/
│   └── seed.sql
│
├── docs/
│
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

You may adjust the structure if needed, but maintain a clean, organized, modular architecture.

Do not put the entire application into one or two large files.

Do not duplicate components unnecessarily.

---

# PHASE 15 — PWA AND OFFLINE SUPPORT

Implement PWA support where practical.

Include:

- Web app manifest.
- Application icons.
- Installable application support.
- Service worker.
- Offline fallback page.
- Cache appropriate static assets.
- Responsive mobile experience.

Offline behavior must be honest and reliable.

If the user loses internet:

- Previously cached application shell can load.
- Previously cached public information can be displayed with a clear stale-data indicator.
- Clearly indicate when live information is unavailable.
- Do not pretend database updates succeeded while offline.
- Do not display outdated evacuation status as real-time information.

Online synchronization should resume when connectivity returns where supported.

Do not introduce expensive paid infrastructure.

---

# PHASE 16 — PROJECT REQUIREMENTS AND DOCUMENTATION

This project must satisfy the supplied Unified Web Development and Database Final Project requirements.

Read and follow the provided course guide and documentation template if they are available in the project folder.

Do not guess their contents.

Ensure the project includes:

- Full-stack React or Vite application.
- Supabase PostgreSQL database.
- Supabase authentication.
- Exactly two roles.
- Protected routes.
- CRUD operations.
- Search and filtering.
- Live dashboard statistics.
- Responsive design.
- Database normalization.
- Genuine many-to-many relationships.
- ERD using Crow's Foot notation.
- Data Dictionary.
- RLS policies on application tables.
- SQL views, functions, or triggers.
- GitHub repository.
- Vercel deployment.
- Complete README.
- Documentation.
- Demo credentials for Admin and Standard User.

Prepare documentation based on the supplied official student template.

Follow the required formatting in that template.

Include:
- Project overview.
- Problem statement.
- Objectives.
- Scope and limitations.
- Requirements.
- System architecture.
- Use case diagram.
- Database ERD.
- Data Dictionary.
- Normalization proof.
- Security and RLS explanation.
- Screenshots.
- Testing documentation.
- Deployment information.
- User guide.
- References.
- AI-use disclosure.

Do not fabricate testing results or screenshots.

---

# PHASE 17 — GITHUB AND VERCEL DEPLOYMENT

## GitHub

Create a clean repository.

Requirements:
- Meaningful incremental commits.
- At least 15 genuine commits throughout development.
- Clear commit messages.
- README.
- No exposed secrets.
- Proper `.gitignore`.

Do not create fake commit history.

## Vercel

Prepare the application for Vercel deployment.

Configure:
- Build command.
- Output directory.
- Environment variables.
- SPA routing fallback if required.
- Production configuration.

Use environment variables for Supabase configuration.

Never commit `.env` files containing real credentials.

Create `.env.example` with placeholder values.

Document the deployment process.

---

# PHASE 18 — TESTING AND QUALITY ASSURANCE

Test all major features.

## Authentication Testing
- Login.
- Registration.
- Logout.
- Password reset.
- Admin access.
- Standard User access.
- Protected routes.

## CRUD Testing
- Create records.
- Read records.
- Update records.
- Delete records.
- Validation.
- Database persistence.

## Security Testing
- RLS policies.
- Role permissions.
- Unauthorized access.
- User ownership.
- Storage access.

## Map Testing
- Map loads correctly.
- Markers appear.
- Layers toggle.
- Search works.
- Filters work.
- Selected location details appear.
- Mobile bottom sheet works.

## Responsive Testing

Compare the actual browser screenshots with the Figma designs at:

- 1440 × 900.
- 1280 × 800.
- 768 × 1024.
- 375 × 812.
- 320 × 700.

Test on mobile browser emulation and, where possible, a real mobile device.

Verify:
- No horizontal scrolling.
- No clipped content.
- No overlapping elements.
- No broken navigation.
- No tiny buttons.
- No unreadable text.
- No distorted images.
- No broken map controls.
- No incorrect desktop components appearing on mobile.

Fix every visible issue before marking a screen complete.

---

# PHASE 19 — DEVELOPMENT WORKFLOW

Follow this implementation workflow.

Do not attempt to build the entire application in one uncontrolled code-generation step.

Work progressively.

## STEP 1 — Inspect the Project

- Inspect the existing project folder.
- Identify existing files.
- Identify existing dependencies.
- Inspect the Figma design.
- Inspect the supplied course guide and documentation template if available.
- Identify missing requirements.
- Do not delete existing working code without a reason.

## STEP 2 — Analyze Figma

Create a design implementation checklist.

For every Figma page, record:

- Frame name.
- Target viewport.
- Layout structure.
- Components.
- Typography.
- Colors.
- Spacing.
- Responsive behavior.
- Assets.

Identify which components can be reused.

Do not begin major UI implementation until you understand the available design references.

## STEP 3 — Project Setup

- Set up Vite.
- Configure React and TypeScript.
- Configure Tailwind CSS.
- Install required dependencies.
- Configure React Router.
- Configure linting and formatting.
- Create the folder structure.

## STEP 4 — Design System Implementation

Implement:
- Colors.
- Typography.
- Spacing.
- Buttons.
- Inputs.
- Cards.
- Badges.
- Navigation.
- Modals.
- Reusable layouts.

Match the Figma design.

## STEP 5 — Public Pages

Implement:
- Landing page.
- About sections.
- Features.
- Public map preview.
- Authentication pages.

## STEP 6 — Supabase Setup

- Configure Supabase.
- Create database migrations.
- Create tables.
- Create relationships.
- Create indexes.
- Create RLS policies.
- Configure Storage.
- Configure triggers and functions.
- Create seed data where appropriate.

## STEP 7 — Authentication and Authorization

- Implement Supabase Auth.
- Implement role management.
- Implement protected routes.
- Implement role-based redirects.
- Test access restrictions.

## STEP 8 — Admin Application

Implement each Admin page according to Figma.

## STEP 9 — Standard User Application

Implement each Standard User page according to Figma.

## STEP 10 — Interactive Map

Implement real Leaflet maps, database-driven markers, map layers, filters, and location panels.

## STEP 11 — Responsive Implementation

Compare every major page against its matching Figma frames.

Fix desktop, tablet, and mobile differences.

## STEP 12 — Testing

Test database, security, CRUD, map, authentication, and responsiveness.

## STEP 13 — Deployment

Prepare GitHub and Vercel deployment.

## STEP 14 — Documentation

Complete project documentation and README.

---

# PHASE 20 — STRICT INSTRUCTIONS FOR CLAUDE CODE

Follow these rules throughout development.

1. Figma is the source of truth for UI/UX.
2. Do not redesign my interface without permission.
3. Do not substitute a generic dashboard template.
4. Inspect all available Figma desktop, tablet, and mobile frames.
5. Reproduce each viewport's corresponding design.
6. Do not simply shrink desktop layouts for mobile.
7. Do not ignore the mobile Figma frames.
8. Do not use fixed desktop dimensions that break mobile.
9. Use reusable components.
10. Keep code organized using the MVC-inspired structure.
11. Use Supabase as the actual database.
12. Do not fake database functionality.
13. Do not use hardcoded dashboard statistics in the final application.
14. Do not invent real-world evacuation center or hazard data.
15. Clearly identify development sample data.
16. Enforce RLS and database security.
17. Never expose service-role credentials.
18. Do not create additional user roles.
19. Do not add booking or payment functionality.
20. Do not claim a feature is complete unless it works.
21. Test every important feature.
22. Fix console errors and build errors.
23. Preserve existing working code when possible.
24. Ask me before making major changes to project scope or stack.
25. Explain important setup steps that require my manual action.

## IMPORTANT: DO NOT STOP AT PLANNING

I want you to actually develop the application.

Do not only give me:
- A project plan.
- A folder structure.
- A list of recommended packages.
- Example components.
- A design explanation.

Implement the actual working application.

If a step requires my credentials, account setup, or Figma access, explain exactly what I need to provide and continue with independent tasks where possible.

After each major phase:
- Summarize what was implemented.
- List files created or changed.
- Identify remaining work.
- Run appropriate tests.
- Fix issues before proceeding.

Maintain a development checklist so no required module is forgotten.

---

# FINAL EXPECTED RESULT

The final result must be a complete, working, secure, database-driven, and fully responsive EvacReady Mati web application.

The application must include:

1. Public landing page.
2. Authentication.
3. Admin dashboard.
4. Standard User dashboard.
5. Interactive Mati City disaster map.
6. Evacuation center management.
7. Food and water locator.
8. Affected-area monitoring.
9. Disaster event management.
10. Relief resource management.
11. Community incident reporting.
12. Report tracking.
13. Emergency announcements.
14. Activity logs.
15. Supabase PostgreSQL database.
16. Supabase authentication.
17. Role-based authorization.
18. Row Level Security.
19. Responsive desktop layouts.
20. Responsive tablet layouts.
21. Responsive mobile layouts.
22. PWA support where practical.
23. GitHub repository.
24. Vercel deployment.
25. Complete project documentation.

## MOST IMPORTANT FINAL REQUIREMENT

**THE DEVELOPED WEBSITE MUST MATCH MY FIGMA DESIGN AS CLOSELY AS POSSIBLE ON BOTH DESKTOP AND MOBILE BROWSERS.**

When I open the website on a desktop, it must reproduce the desktop Figma design.

When I open the website on a tablet, it must reproduce the tablet Figma design.

When I open the website on a mobile browser, it must reproduce the mobile Figma design.

Do not treat mobile responsiveness as an optional improvement. It is a core project requirement.

I want the actual developed application to look like the design I created in Figma, not just a website with similar colors.

Start by inspecting my Figma design and existing project files. Then follow the development workflow and build the complete application