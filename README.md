# Saathi MVP

A prototype for funded community infrastructure repairs.

## Important boundary

This prototype does not replace official traffic fines or collect fine payments. It demonstrates voluntary commitments to verified public-repair projects. Production use requires government, municipal, PWD, police, payment, audit, and legal approvals.

## Run

```powershell
node server.js
```

Open `http://localhost:4173`.

## MVP behavior

- Browse repair projects by area and status.
- Commit a demo amount to a project.
- View progress and a repair lifecycle timeline.
- When a project reaches its target, the status changes to "With department".
- Contributions are stored in browser localStorage.

## Production architecture

Before launch, add:

1. Authenticated citizen, officer, contractor, and department roles.
2. A verified-project workflow using location evidence and a government-approved estimate.
3. Escrow or restricted payment accounts through a licensed PSP and auditor.
4. Unique receipt IDs, immutable audit logs, refunds, and reconciliation.
5. PWD or municipal issue assignment, escalation at 10 days, and proof of completion.
6. SMS, WhatsApp, email, push, and in-app notifications.
7. Public tender, conflict-of-interest, anti-fraud, and accessibility controls.

## Pitch position

Saathi should first be pitched as an infrastructure transparency and citizen contribution platform, not an alternative to fines. The strongest pilot is a time-bound agreement with one ward or one municipal department for a limited set of verified projects.
