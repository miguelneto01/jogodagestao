# Modelos externos (CAD / GLB)

Para trocar uma peça procedural por um modelo detalhado, salve o `.glb` aqui e registre em `manifest.json`:

```json
{ "overrides": { "piston-1": { "file": "pistao.glb", "scale": 1, "position": [0, 0, 132], "rotation": [0, 0, 0] } } }
```

- As chaves precisam ser únicas entre os motores: prefixe com o motor, como `moto/piston`. Sem prefixo vale para o AP.
- Unidades em **milímetros**; eixo do virabrequim = Z, +Y para os cilindros, +X lado dos coletores.
- A chave é o `id` do componente (ver `docs/motores/`).
- A animação da peça continua valendo: ela move o grupo que contém o modelo. Em peças animadas,
  o `position` é relativo a esse grupo (no pistão, a origem é o centro do pino).
- GLB com compressão Draco/KTX2 exigiria configurar os decodificadores no `GLTFLoader`.
