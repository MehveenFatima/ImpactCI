# ImpactCI Backend (Core Engine)

Java 21 · Spring Boot 3 · Maven · JGit · JavaParser · PostgreSQL

Modules:
- **Change Detector**: reads the commit / PR diff with JGit and finds changed classes.
- **Dependency Graph Builder**: parses source code with JavaParser into a class-level "used-by" graph.
- **Impact Analyzer**: reverse BFS from changed classes to the affected tests, O(V + E).
- **Safety Net**: full test run for build/config changes and a nightly full run.
- **Test Executor**: runs the selected JUnit 5 tests and stores results in PostgreSQL.
- **Flaky Test Detector**: finds tests that pass and fail on the same code.
- **REST API**: serves the React dashboard and receives GitHub webhooks.
