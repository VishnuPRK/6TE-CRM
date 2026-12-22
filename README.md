# 6TE-CRM

A construction site CRM for tracking projects, works, workers, attendance, salary, materials and daily spends. Built with React 18, Vite and React Router, based on `Site CRM Design.pdf`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Log in with any email and a password of 4 or more characters. This is a demo login with no backend.

Data is saved in the browser (localStorage). Use **Reset demo data** at the bottom of the sidebar to restore the sample projects.

## How the logic works

| Area | Rule |
| --- | --- |
| **Spend** | Every rupee is an expense entry (Salary, Material, Transport, Food, Rent, Other) tied to a project and, usually, a work. Project and work "spent" figures are always the sum of these entries. |
| **Budget** | Balance = budget âˆ’ spent. A project that has spent more than its budget shows as *Over budget*. An active project past its end date shows as *Delayed*. The dashboard shows an alert for both. |
| **Attendance â†’ salary** | Saving attendance books one "Day salary, *work* team" spend for that day and work. Saving the same day again replaces it, so the spend is never counted twice. |
| **Salary types** | Day: present = full rate, half day = half, absent = 0. Month: rate Ã· working days in the month (Monâ€“Sat). Hour: hours Ã— rate. |
| **Payments** | Payments and advances reduce what a worker is owed (due = earned âˆ’ paid). They are not new spends, because the salary was already booked by attendance. |
| **Stock** | Balance = purchased + moved in âˆ’ used âˆ’ moved out. Stock at or below a material's reorder level shows as *Low*. |
| **Purchases** | Adding a purchase adds stock and, by default, books a Material spend. Recording use takes stock out of the project and books it to a work, with no new spend. |
| **Moving material** | Moves stock to a work on another project. With "Move the cost too", the cost leaves the source project's spend and is added to the destination's. |

All of these rules live in `src/store/selectors.js` and `src/store/actions.js`. Pages only read data through them.

## Folder structure

```
src/
â”œâ”€â”€ main.jsx                  # Entry: providers + global styles
â”œâ”€â”€ App.jsx                   # All routes
â”œâ”€â”€ constants/                # Categories, statuses, units, navigation
â”œâ”€â”€ lib/                      # Pure helpers: â‚¹ formatting, dates, CSV export, ids
â”œâ”€â”€ hooks/                    # useMediaQuery
â”œâ”€â”€ store/                    # State management
â”‚   â”œâ”€â”€ AppProvider.jsx       #   Context + localStorage persistence
â”‚   â”œâ”€â”€ reducer.js            #   State changes
â”‚   â”œâ”€â”€ actions.js            #   Action creators (what the UI calls)
â”‚   â”œâ”€â”€ selectors.js          #   Business rules (spend, salary, stock)
â”‚   â””â”€â”€ seed.js               #   Demo data matching the design
â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ ui/                   # Design system: Button, Card, Badge, Avatar, RulerBar, Segmented, Field, Modal, Toastâ€¦
â”‚   â”œâ”€â”€ layout/               # AppLayout, Sidebar, MobileNav, PageHeader, Logo
â”‚   â””â”€â”€ forms/                # Project / work pickers shared by many forms
â”œâ”€â”€ features/                 # One folder per screen; components and CSS live together
â”‚   â”œâ”€â”€ auth/                 #   Login, session, crane illustration
â”‚   â”œâ”€â”€ dashboard/
â”‚   â”œâ”€â”€ projects/             #   List, new project, project detail, work detail
â”‚   â”œâ”€â”€ workers/
â”‚   â”œâ”€â”€ attendance/
â”‚   â”œâ”€â”€ salary/
â”‚   â”œâ”€â”€ materials/
â”‚   â”œâ”€â”€ expenses/             #   Expense list + Add spend (desktop and phone)
â”‚   â””â”€â”€ reports/              #   Report definitions, table, chart
â””â”€â”€ styles/                   # tokens â†’ base â†’ components â†’ layout â†’ utilities â†’ print
```

## Screens

Desktop: Login, Dashboard, Projects, New project, Project detail, Work detail, Workers, Attendance, Salary, Materials, Daily expenses, Reports.
Phone (under 768px): bottom bar with Home, Attendance and Add spend, plus a menu for everything else.

Reports: **Export Excel** downloads a CSV that opens in Excel. **Export PDF** opens the print dialog with a print-only layout, so you can choose "Save as PDF".

## Next steps for production

- Replace `AuthContext` and `AppProvider` persistence with a real API (the `actions.js` functions are the place to call it).
- Add roles, for example a site supervisor who can only mark attendance and add spends.
