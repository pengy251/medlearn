# MedLearn — Educational Platform Prototype

MedLearn is an educational web-app prototype for medical students. This repository contains an earlier demonstration implementation of a student learning platform, including sample interfaces for courses, summaries, flashcards, quizzes, and exams.

> **Prototype notice:** This repository is an educational/demo codebase, not the production MedLearn service. Authentication, authorization, persistence, and some content flows are mocked or browser-local. Do not deploy it as a real student service or use it to store personal, academic, or medical information without implementing and independently reviewing proper backend security.

## Features represented

- Student dashboard and course navigation
- Course summaries and learning resources
- Flashcard study interface
- Course quizzes and exam-style practice
- Administrative content-management screens
- Sample/demo data for interface development

The exact feature set and completeness may vary across screens. Some functionality is illustrative rather than production-ready.

## Technology

- React
- TypeScript
- TanStack Start
- Tailwind CSS
- Vite

## Run locally

Requirements: Node.js (LTS recommended) and npm.

```bash
git clone https://github.com/pengy251/medlearn.git
cd medlearn
npm install
npm run dev
```

Use only fictional data when exploring the prototype. Review the source and configuration before exposing a local instance to a network.

## Security and production use

- The prototype's browser-side admin/student state is not a security boundary.
- Do not put secrets, service-role keys, passwords, or private API credentials in client-side code.
- Do not connect this prototype to a production database containing real users unless proper server-side authentication, authorization, row-level security, and data handling have been implemented and tested.
- Before deployment, replace demo persistence and authentication with a secure backend and conduct a security review.
- If you discover a security issue, do not publish exploit details or sensitive data in a public issue.

## Scope and content

This repository is an older prototype and is separate from any production MedLearn service. Names, logos, sample records, course material, images, and other assets may have separate rights or restrictions. The MIT license below applies to the repository code only to the extent that the repository owner has the right to license it; it does not grant rights to third-party materials.

## License

The code in this repository is made available under the MIT License. See [LICENSE](./LICENSE).

Third-party assets and content, if any, remain subject to their respective licenses and terms.
