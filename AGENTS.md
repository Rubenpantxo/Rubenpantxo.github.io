# Instrucciones para agentes (Copilot, Codex, Claude y otros)

Este repositorio es la web de rubenpantxo.com (GitHub Pages). Estas reglas valen para cualquier agente que trabaje en él.

## Carpetas: un solo clon y las ramas en `bifurcaciones/`

En el PC la carpeta es `%USERPROFILE%\source\repos\Github\` y contiene:

```
Github/
├── Rubenpantxo.github.io/     ← el único clon del repositorio
└── bifurcaciones/             ← todas las demás ramas, una carpeta por rama
    └── feat-mi-tema/          ← worktree de la rama feat/mi-tema
```

- **No clones el repositorio otra vez** ni crees carpetas tipo `Rubenpantxo.github.io-main`, `-copia` o similares junto al clon.
- Para trabajar en otra rama sin tocar la que está abierta en el clon, crea un **worktree dentro de `bifurcaciones/`**, con el nombre de la rama cambiando `/` por `-`:

  ```
  git -C Rubenpantxo.github.io fetch --prune origin
  git -C Rubenpantxo.github.io worktree add ..\bifurcaciones\feat-mi-tema -b feat/mi-tema origin/main
  ```

- **Nunca** crees worktrees en carpetas temporales (`%TEMP%`, `AppData\Local\Temp`) ni en la carpeta de estado de la sesión del agente (`.copilot\session-state\…`): quedan registrados en el repositorio y se olvidan allí.
- Cuando el PR de la rama esté fusionado, quita su worktree:

  ```
  git -C Rubenpantxo.github.io worktree remove ..\bifurcaciones\feat-mi-tema
  ```

## Ramas y `main`

- Trabajo nuevo = rama nueva sacada de `origin/main` (tras `git fetch --prune origin`), con un nombre que diga de qué va (`feat/…`, `fix/…`, `docs/…`).
- **`main` solo se actualiza por pull request.** No hagas `git push origin main`, ni commits directos en `main`, ni abras `main` en un worktree para subir cambios.
- Flujo: rama nueva desde `origin/main` → cambio → pruebas → commit → push de la rama → PR a `main`. No fusiones el PR salvo que Rubén lo pida.
- No hagas force-push ni borres ramas sin preguntar.

## Qué no se sube

- Nada de `node_modules/`, `dist/` ni salidas de compilación dentro de `prototipos/`: la versión publicada de cada juego va en `juegos/<juego>/` o `aplicaciones/<app>/`.
- Nada de claves, tokens ni `.env` (hay un hook de gitleaks antes del push).

## Idioma

Responde y escribe commits y PRs en castellano.
