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

Base de preparación: si `registro-fotos` va por delante de main (hay un registro
esperando promoción), se construye encima de ella para no pisarlo. Si las ramas
divergieron, se para y se avisa: hay que reconciliar a mano antes de publicar.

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


def existe_ref(repo, ref):
    return git(repo, "rev-parse", "--verify", "-q", ref, check=False).returncode == 0


def es_ancestro(repo, a, b):
    return git(repo, "merge-base", "--is-ancestor", a, b, check=False).returncode == 0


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
        # Clon parcial: el repo web pesa cientos de MB y solo hace falta un archivo.
        subprocess.run(
            ["git", "clone", "-q", "--filter=blob:none", "--no-checkout", remote, str(repo)],
            check=True,
        )
        git(repo, "config", "user.name", "Bishi")
        git(repo, "config", "user.email", "clabhfdevelopment@gmail.com")
        git(repo, "fetch", "-q", "origin")

        hay_rama = existe_ref(repo, f"origin/{RAMA}")
        if hay_rama and es_ancestro(repo, "origin/main", f"origin/{RAMA}"):
            base = f"origin/{RAMA}"  # registro esperando promoción: construir encima
        elif not hay_rama or es_ancestro(repo, f"origin/{RAMA}", "origin/main"):
            base = "origin/main"
        else:
            sys.exit(
                f"{RAMA} y main divergieron; reconciliar a mano antes de publicar "
                "para no perder claves de ninguno de los dos lados"
            )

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
            git(repo, "fetch", "-q", "origin", "main")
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
