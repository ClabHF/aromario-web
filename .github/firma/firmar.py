"""Firma de los archivos que la app aplica (orden de Claudio, 1.1.33): precios.json, verified_photos.json y
descargas.json (manifiesto de datos de la nube, 2026-11-13).

Uso: python3 .github/firma/firmar.py precios.json verified_photos.json
Escribe <archivo>.sig al lado: firma ECDSA P-256 / SHA-256 (DER) de los bytes exactos del archivo, en base64.
La clave privada (PEM, PKCS#8) viene del secreto de GitHub Actions FIRMA_CLAVE_PRIVADA; nunca está en el repo.
La pública va dentro de la app (SignedFiles.kt). Sin el secreto, sale con aviso y código 0 (no firma).
"""
import base64, os, sys
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec

# Clave pública que lleva la app (SignedFiles.kt). Verificar contra ella, no solo contra
# la derivada del secreto: si el secreto no correspondiera, la app rechazaría todo.
PUBLICA_APP_B64 = (
    'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE+SwCEmkoNx9zAlnHbgDrNfNI+Qfjau5MF8q39AUrHytQYH4E5IWHBfkuHa5Ixf5RCBCEScvRg5uPvA8izBSPhg=='
)
pub_app = serialization.load_der_public_key(base64.b64decode(PUBLICA_APP_B64))

pem = os.environ.get('FIRMA_CLAVE_PRIVADA', '').strip()
if not pem:
    print('::warning::Falta el secreto FIRMA_CLAVE_PRIVADA: no se firma (la app 1.1.33+ no aplicará el archivo).')
    # En la rama de preparación la firma es obligatoria: sin ella no se promueve nada.
    sys.exit(1 if os.environ.get('FIRMA_REQUERIDA') == '1' else 0)
key = serialization.load_pem_private_key(pem.encode(), password=None)
for f in sys.argv[1:]:
    if not os.path.isfile(f):
        print('no está', f, '(se salta)')
        continue
    data = open(f, 'rb').read()
    sig = key.sign(data, ec.ECDSA(hashes.SHA256()))
    pub_app.verify(sig, data, ec.ECDSA(hashes.SHA256()))   # comprobación antes de publicar
    open(f + '.sig', 'w').write(base64.b64encode(sig).decode() + '\n')
    print('firmado', f, len(data), 'bytes')
