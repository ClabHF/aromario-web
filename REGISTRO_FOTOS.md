# Publicar el registro de fotos

`verified_photos.json` **nunca se empuja directo a `main`**. Si llega a `main` antes que su
firma, GitHub Pages lo sirve con la firma anterior y la app lo rechaza («firma no válida» en
Crashlytics; 23 eventos en 18 usuarios en 24 h el 2026-12-16, con ventanas de 16 a 36
segundos entre el JSON y su firma).

## Vía vigente (2026-12-16)

1. Construir el registro nuevo completo sobre el vigente servido.
2. Publicarlo con el helper, que lo empuja a la rama de preparación `registro-fotos`
   (Pages no la sirve) y espera la promoción:

   ```bash
   python3 herramientas/publicar_registro_fotos.py \
       --archivo /ruta/al/verified_photos.json \
       --mensaje "Registro fotos <lote>: N claves nuevas (AAAA-MM-DD)"
   ```

3. El workflow `.github/workflows/firmar.yml` firma el JSON en la rama de preparación,
   verifica la firma contra la clave pública de la app y promueve a `main` **un solo
   commit con `verified_photos.json` y `verified_photos.json.sig` juntos**. Si la firma no
   valida, no promueve nada y el registro servido queda intacto.
4. Tras la promoción, verificar el par servido en `https://aromario.app/verified_photos.json`
   y su `.sig` (firma ECDSA P-256 válida contra la clave de `SignedFiles.kt`).

Si ya hay un registro esperando en `registro-fotos`, el helper construye encima de él para
no pisarlo. Si `registro-fotos` y `main` divergieron, el helper se para: reconciliar a mano.

El camino viejo (JSON directo a `main` y firma en otro commit) queda solo como respaldo del
workflow para subidas a mano y para `precios.json`/`descargas.json`. No usarlo para el
registro de fotos.
