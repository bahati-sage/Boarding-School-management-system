# API Documentation

Base URL: `/api`

## Auth
- `POST /auth/login` Login and receive JWT
- `GET /auth/me` Return current user

## Users (Admin)
- `GET /users` List users (`?role=&status=&search=`)
- `POST /users` Create user
- `PATCH /users/:id` Update user
- `PATCH /users/:id/disable` Disable user

## Students
- `GET /students` List students (`?search=&grade=&parentId=&status=`)
- `POST /students` Create student (Admin/Prefect/Parent). Parents create pending students.
- `GET /students/:id` Student details (includes checklist, payments, behavior)
- `PATCH /students/:id` Update student (Admin/Prefect)
- `PATCH /students/:id/approve` Approve student (Admin/Prefect)
- `PATCH /students/:id/pocket-money` Update pocket money (Parent/Admin)
- `DELETE /students/:id` Remove student (Admin)

## Checklist
- `GET /checklists/items` List checklist items
- `POST /checklists/items` Create item (Prefect/Admin)
- `PATCH /checklists/items/:id` Update item (Prefect/Admin)
- `GET /checklists/students/:studentId` Student checklist
- `PATCH /checklists/students/:studentId/items/:itemId` Update checklist status (Prefect/Admin)

## Finance
- `GET /finance/fees` List fees
- `POST /finance/fees` Create fee (Prefect/Admin)
- `PATCH /finance/fees/:id` Update fee (Prefect/Admin)
- `GET /finance/payments` List payments (Prefect/Admin)
- `GET /finance/students/:studentId` Student payments
- `PATCH /finance/students/:studentId/fees/:feeId` Update payment status (Prefect/Admin)

## Behavior
- `GET /behavior/students/:studentId` List behavior records
- `POST /behavior/students/:studentId` Add behavior record (Prefect/Admin)

## Notifications
- `GET /notifications` List notifications for current user
- `PATCH /notifications/:id/read` Mark one notification as read
- `PATCH /notifications/read-all` Mark all as read

## Reports (Admin/Prefect)
- `GET /reports/entrance` Entrance checklist statistics
- `GET /reports/missing-items` Most common missing items
- `GET /reports/financial-summary` Financial summary
- `GET /reports/behavior` Behavior analytics
- `GET /reports/entrance/pdf` Download PDF report
