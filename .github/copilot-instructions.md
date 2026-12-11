# Instrucciones para GitHub Copilot

Sigue las reglas de [`AGENTS.md`](../AGENTS.md) en la raíz del repositorio. Lo esencial:

- **Un solo clon:** `%USERPROFILE%\source\repos\Github\Rubenpantxo.github.io`. No crees otro clon ni carpetas como `Rubenpantxo.github.io-main` junto a él.
- **Otras ramas, solo como worktree en `..\bifurcaciones\<rama-con-guiones>`**, sacadas de `origin/main`:
  `git -C Rubenpantxo.github.io worktree add ..\bifurcaciones\feat-mi-tema -b feat/mi-tema origin/main`
- **Nunca** crees worktrees en `%TEMP%`, `AppData\Local\Temp` ni en `.copilot\session-state\…`.
- **`main` solo por pull request:** nada de `git push origin main` ni commits directos en `main`. Rama → push → PR, y no fusionar salvo que Rubén lo pida.
- Al fusionarse el PR, quita el worktree con `git worktree remove`.
- Responde en castellano.
