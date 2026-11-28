# Booking Request Service

Karim Abo Elnaser's service in the Team 05 project "Tour Package Booking Requests" (25CSCI37H Cloud Computing, BUE).
The full team project is at https://github.com/marwan239310/Tour-Package-Booking-Request. This repository holds only my part.

Customers use this service to send a booking request for a tour package, see their requests, change the number of travelers while the request is pending, and cancel.

## What is in this repository

```text
booking_service/   Node.js + Express API (routes -> controllers -> services), tests, Floci deploy script
  README.md        How to run, test and deploy the service, and its endpoints
  design.md        Data model, status flow, endpoints and business rules
Frontend/          booking.html (send a request) and my-bookings.html (my requests)
infra/floci/       docker-compose file that starts Floci (the AWS emulator)
```

## Cloud services used

API Gateway (HTTP API) -> AWS Lambda (Express through serverless-http) -> DynamoDB (`BookingRequests`, `StatusHistory`),
SNS (`booking-status-topic`) for cancel notifications, IAM (least-privilege role) and CloudWatch Logs. Everything runs on Floci.

## Depends on

- The **package service** (Marwan) for the package list and `PATCH /packages/:id/reserve` and `/release`.
- The **review and notification service** (Ahmed), which reads the same tables, changes the status and emails the customer.

## Quick start

```bash
cd booking_service
npm install
npm test          # 17 tests
npm start         # http://localhost:3002
```

See `booking_service/README.md` for the full steps, including the deploy to Floci.
