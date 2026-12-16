#!/usr/bin/env python3
"""Publica verified_photos.json sin ventana de firma desincronizada.

Uso:
  python3 herramientas/publicar_registro_fotos.py \
      --archivo /ruta/al/verified_photos.json --mensaje "Registro fotos ..."

El JSON NO se empuja a main. Se empuja a la rama de preparación `registro-fotos`
(que GitHub Pages no sirve); el workflow .github/workflows/firmar.yml lo firma,
verifica la firma contra la clave pública de la app y promueve a main un solo
commit con JSON y firma juntos. Este script espera a ver esa promoción en
origin/main y comprueba que el blob promovido es exactamente el archivo dado.

Base de preparación: si `registro-fotos` trae un registro distinto al de main
(hay uno esperando promoción), se construye encima de ella para no pisarlo.
La promoción copia solo el par JSON+firma sobre el main vigente, así que otros
cambios en main mientras tanto no se pierden.

La credencial sale del remote `origin` del clon local de aromario-web
(~/workspace/aromario-web-repo por defecto, o --repo). Nunca se imprime.
"""
import argparse
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time

RAMA = "registro-fotos"
ARCHIVO = "verified_photos.json"


def git(repo, *args, check=True, capture=False):
    return subprocess.run(
        ["git", "-C", str(repo), *args],
        check=check,
        capture_output=capture,
        text=True,
    )


def blob(repo, ref):
    r = git(repo, "rev-parse", f"{ref}:{ARCHIVO}", check=False, capture=True)
    return r.stdout.strip() if r.returncode == 0 else None


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--archivo", required=True, help="verified_photos.json nuevo, ya construido")
    ap.add_argument("--mensaje", required=True, help="mensaje del commit de registro")
    ap.add_argument(
        "--repo",
        default=str(pathlib.Path.home() / "workspace" / "aromario-web-repo"),
        help="clon local de aromario-web del que se toma el remote origin",
    )
    ap.add_argument("--espera-segundos", type=int, default=600)
    args = ap.parse_args()

    nuevo = pathlib.Path(args.archivo)
    datos = nuevo.read_bytes()
    json.loads(datos)  # no publicar un registro que no parsea

    remote = git(args.repo, "remote", "get-url", "origin", capture=True).stdout.strip()
    if not remote:
        sys.exit("El clon indicado no tiene remote origin")

    with tempfile.TemporaryDirectory(prefix="registro-fotos-") as tmp:
        repo = pathlib.Path(tmp) / "web"
        # Clon parcial y superficial: el repo web pesa cientos de MB y solo hace
        # falta un archivo de la punta de main (y de la rama de preparación).
        subprocess.run(
            [
                "git", "clone", "-q", "--depth", "1", "--branch", "main",
                "--filter=blob:none", "--no-checkout", remote, str(repo),
            ],
            check=True,
        )
        git(repo, "config", "user.name", "Bishi")
        git(repo, "config", "user.email", "clabhfdevelopment@gmail.com")
        # Solo el registro y su firma en el árbol de trabajo; sin esto el checkout
        # bajaría todos los blobs del sitio.
        git(repo, "sparse-checkout", "init", "--no-cone")
        git(repo, "sparse-checkout", "set", f"/{ARCHIVO}", f"/{ARCHIVO}.sig")
        hay_rama = bool(
            subprocess.run(
                ["git", "ls-remote", remote, f"refs/heads/{RAMA}"],
                capture_output=True, text=True, check=True,
            ).stdout.strip()
        )
        if hay_rama:
            git(repo, "fetch", "-q", "--depth", "1", "origin", RAMA)

        if hay_rama and blob(repo, "FETCH_HEAD") != blob(repo, "origin/main"):
            git(repo, "update-ref", f"refs/remotes/origin/{RAMA}", "FETCH_HEAD")
            base = f"origin/{RAMA}"  # registro esperando promoción: construir encima
        else:
            base = "origin/main"

        git(repo, "checkout", "-q", "-B", RAMA, base)
        destino = repo / ARCHIVO
        if destino.exists() and destino.read_bytes() == datos:
            print("Sin cambios: el registro ya es este")
            return
        destino.write_bytes(datos)
        git(repo, "add", ARCHIVO)
        git(repo, "commit", "-q", "-m", args.mensaje)
        esperado = blob(repo, "HEAD")
        push = git(repo, "push", "origin", f"HEAD:{RAMA}", check=False, capture=True)
        if push.returncode != 0:
            sys.exit(
                "Push a la rama de preparación rechazado (otro registro llegó primero). "
                "Reconstruir el registro sobre el vigente y reintentar; no forzar."
            )
        print(f"En preparación ({RAMA}): {git(repo, 'rev-parse', '--short', 'HEAD', capture=True).stdout.strip()}")

        limite = time.time() + args.espera_segundos
        while time.time() < limite:
            time.sleep(10)
            git(repo, "fetch", "-q", "--depth", "1", "origin", "main")
            if blob(repo, "origin/main") == esperado:
                sig = git(repo, "show", f"origin/main:{ARCHIVO}.sig", capture=True).stdout.strip()
                if not sig:
                    sys.exit("Promovido sin firma: revisar el workflow firmar.yml")
                print(
                    "Promovido a main con su firma: "
                    + git(repo, "log", "-1", "--format=%h %s", "origin/main", capture=True).stdout.strip()
                )
                return
        sys.exit(
            f"La promoción no llegó a main en {args.espera_segundos} s. "
            "Revisar la corrida de firmar.yml en GitHub Actions; el registro servido sigue siendo el anterior."
        )


if __name__ == "__main__":
    main()
