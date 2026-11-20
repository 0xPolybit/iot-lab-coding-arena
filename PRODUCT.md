# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Tauri v2 and Rust for the desktop shell and local execution; React, TypeScript, Vite, pnpm, Tailwind CSS, React Router, TanStack Query, Monaco Editor, Firebase Authentication, Cloud Firestore, and Firestore Security Rules for the frontend and data layer. shadcn/ui is available for components where it fits. (Specified by the developer.)

## Users

Authenticated students with a verified `@kiit.ac.in` account use the app as guests or IoT Lab members. Administrators manage users and roles. The primary confirmed workflow is practicing company interview questions from the public catalog.

## Product Purpose

The app is a desktop competitive-programming environment for KIIT students. Students browse company interview sheets and problems, write code, compile and run it locally, and track practice progress. (The product purpose and workflow are derived from the developer's brief.)

## Positioning

Working hypothesis: combine a public company interview question catalog with a desktop editor and local code runner. The repo contains no existing positioning statement; do not invent official competition rules, question copy, or ranking claims.

## Operating Context

The editor, compiler detection, compilation, execution, and local judging run on the student's computer. Google Authentication and Firestore provide identity and shared practice progress. A user's role is resolved from a Firestore assignment, with no role selector during login and no Firebase custom claims.

## Capabilities and Constraints

- Roles are guest, member, and admin. A guest is an authenticated KIIT student without an IoT Lab membership assignment.
- Firebase is already configured on the Spark plan. Keep the design compatible with Spark and do not add a paid or trusted server dependency.
- Native responsibilities include the local authentication bridge, compiler detection, compilation, code execution, local judging, and process management.
- Product success beyond completing practice problems, exact admin workflows, and any trusted scoring or anti-cheat requirements remain open.

## Evidence on Hand

The starting repo had no application code or challenge data. Firebase web configuration exists in the developer's ignored `.env.local`; its values must remain private and unchanged. Do not fabricate question content, user records, or competition results.

## Product Principles

- Keep the company-sheet practice workflow easy to resume.
- Run student code on the local machine.
- Derive roles from developer-managed Firestore data.
- Keep Firebase Spark as a hard architecture constraint.
