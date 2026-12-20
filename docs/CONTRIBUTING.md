# Contributing Guidelines

## 1. Development Environment

- Python 3.11
- Node.js 26
- Git
- Visual Studio Code

All members should use the agreed development environment.

## 2. Branch Naming

The main branch contains stable and reviewed source code.

Suggested feature branches:

- feature/frontend
- feature/detection
- feature/ocr
- feature/backend
- feature/database

Each member works on an assigned feature branch.

## 3. Development Workflow

Update the main branch:

```powershell
git switch main
git pull origin main
```

Create a feature branch:

```powershell
git switch -c feature/your-feature
```

Implement assigned functionality and run local checks:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
```

Review changes:

```powershell
git status
git diff
```

Commit completed changes:

```powershell
git add .
git commit -m "Describe completed changes"
```

Push the feature branch:

```powershell
git push -u origin feature/your-feature
```

Create a Pull Request targeting main.

## 4. Updating a Feature Branch

Commit or stash unfinished changes before updating.

```powershell
git fetch origin
git merge origin/main
```

Resolve merge conflicts if necessary and run tests again.

## 5. Commit Messages

Use short and meaningful English commit messages.

Examples:

- Implement dashboard layout
- Add license plate detection
- Improve OCR preprocessing
- Implement image recognition API
- Add video processing service
- Implement recognition history
- Add statistics API
- Update project documentation
- Merge main into feature branch

Commits should represent actual completed work.

## 6. Pull Request Requirements

- Describe the implemented functionality.
- Include relevant test results.
- Resolve merge conflicts.
- Review changes before merging.
- Pass all applicable CI checks.

## 7. Continuous Integration

The project contains five CI jobs:

- Frontend CI
- Backend CI
- Security CI
- Integration and E2E CI
- AI Recognition CI

AI functional tests are enabled when AI dependencies
and functional tests are provided.

## 8. Source Code Rules

- Follow the existing project structure.
- Follow the shared EditorConfig settings.
- Reuse existing components and services.
- Follow the agreed API contract.
- Coordinate changes to shared modules.
- Do not modify another member's assigned module
  without discussion.

## 9. Git Rules

Do not commit:

- Python virtual environments.
- Node.js dependencies.
- Environment files containing secrets.
- Generated database files.
- Training datasets.
- Large model weights.
- Temporary files and generated reports.
- Private vehicle information.

Automatic dependency-update commits are not used.

## 10. Responsibilities

Each member is responsible for implementing, testing
and committing their assigned functionality.

The team leader coordinates shared configuration,
code review and integration.
