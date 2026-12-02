# Firmware Development Rules

## Coding Rules
- Follow the existing coding style.
- Do not modify public APIs without approval.
- Avoid unnecessary refactoring.
- Preserve hardware register settings.

## Build Rules
- Use the existing build script.
- Check the build exit code.
- Record all compiler errors.

## Debug Rules
- Reproduce the issue before modifying code.
- Add targeted debug logs when necessary.
- Identify the root cause.
- Apply the smallest possible fix.

## Validation
- Run existing tests.
- Add regression tests.
- Report tests that require real hardware.

## Security
- Do not upload proprietary source code.
- Do not access credentials or private keys.
- Do not deploy or flash without approval.

