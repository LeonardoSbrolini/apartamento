# Apartamento 3D · Residencial Colorado – Planta 3

Modelo 3D decorado e navegável da planta 3 (2 dormitórios) do Residencial Colorado, feito com
**Next.js**, **Tailwind CSS** e **react-three-fiber** (Three.js + drei).

## Como rodar

```bash
npm install
npm run dev
# abra http://localhost:3000
```

Build de produção: `npm run build && npm start`.

## O que dá para fazer

- **Vistas**: *Perspectiva*, *Isométrica* e *De cima* (3D, girar arrastando, aproximar rolando, mover
  com o botão direito) e *Planta baixa* (vista ortográfica de cima, com paredes cortadas em preto e o
  nome, as medidas e a área de cada ambiente). Nas vistas 3D as paredes começam cortadas a 1,15 m; o
  botão *Paredes inteiras* mostra o pé-direito completo.
- **Caminhar**: visão em primeira pessoa a 1,60 m. Clique na cena para olhar com o mouse,
  `W A S D` ou setas para andar, `Shift` para correr, `Esc` para soltar o mouse. Paredes e móveis
  grandes têm colisão. No celular: arraste para olhar e use os botões na tela.
- **Ambientes**: clique num ambiente (no painel ou no rótulo da maquete) para ir até ele.
- **Dia / Noite**: troca a iluminação (sol + céu, ou luminárias acesas).

## Estrutura

| Arquivo | Conteúdo |
| --- | --- |
| `src/lib/plan.ts` | A planta: paredes, portas, janelas, cômodos e áreas (em metros). É aqui que se ajustam medidas. |
| `src/lib/collision.ts` | Colisão do modo caminhar. |
| `src/components/three/Architecture.tsx` | Gera paredes com vãos, pisos, soleiras, caixilhos, portas e forro a partir de `plan.ts`. |
| `src/components/three/Furniture.tsx` | Todos os móveis e a decoração de cada ambiente. |
| `src/components/three/textures.ts` | Texturas procedurais (madeira, porcelanato, azulejo, tapetes). |
| `src/components/three/materials.ts` | Materiais PBR compartilhados (tecido, madeira, metal, cerâmica, vidro, pedra). |
| `src/components/three/Scene.tsx` | Canvas, luzes, câmera orbital e modo caminhar. |
| `src/components/Viewer.tsx` | Interface (Tailwind). |

Os móveis são modelados em código (cantos arredondados, peças torneadas, folhas de plantas) com
materiais PBR: tecido com brilho de fibra, madeira com veio, cerâmica, metal, vidro e pedra. A cena
usa oclusão ambiente (N8AO) e antisserrilhado (SMAA). Não há arquivos 3D externos, então o projeto
funciona offline e é leve. As medidas dos móveis seguem as desenhadas na planta.

## Medidas e suposições

As medidas internas seguem as cotas da planta:

| Ambiente | Medida |
| --- | --- |
| Quarto 1 | 3,75 × 2,55 m |
| Quarto 2 | 2,40 × 3,00 m |
| Sala | 3,90 × 4,35 m |
| Cozinha + A.S. | 1,65 × 3,80 m |
| Banho | ≈ 1,25 × 2,40 m |
| Circulação | 1,05 × 0,90 m |

Estimado a partir da imagem (sem cota): espessura das paredes (10 cm internas, 15 cm externas),
posição e largura exatas de portas e janelas, pé-direito (2,60 m), altura de peitoris e a área de
cada ambiente. A decoração é original, inspirada na distribuição de móveis da planta.

## Hospital (só paredes) · `/hospital`

Modelo 3D só com paredes e pilares de um hospital, traçado sobre a planta detalhada enviada. Abra
`http://localhost:3000/hospital`. Vistas *Perspectiva*, *Isométrica*, *De cima* e *Planta baixa*;
botões para cortar as paredes a 1,20 m ou mostrar o pé-direito inteiro (3,00 m) e para mostrar os
nomes dos ambientes. A escala foi tirada das áreas escritas na planta (1 px ≈ 0,046 m, bloco de
≈ 21,5 × 35 m). Toda a geometria está em `src/lib/hospital-plan.ts`; a cena em
`src/components/hospital/`.
