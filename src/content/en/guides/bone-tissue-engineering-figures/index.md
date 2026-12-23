---
title: 'How to Draw Bone Tissue Engineering Figures: Bone Cells, Osteons, Fracture Healing and Micro-CT Labels, Done Right'
seoTitle: 'Bone Tissue Engineering Figures: Drawing Bone Cells Correctly'
slug: 'bone-tissue-engineering-figures'
description: 'A practical guide to schematics and graphical abstracts for bone and biomaterials papers: how to draw osteoclasts, osteoblasts and osteocytes correctly, common mistakes in long bones, osteons, growth plates and fracture healing, how to show RANKL/RANK/OPG, standard micro-CT and histomorphometry abbreviations, and critical-size defect models.'
keywords: ['bone tissue engineering schematic', 'graphical abstract bone scaffold', 'osteoclast illustration', 'osteoblast vs osteocyte vs osteoclast', 'RANKL RANK OPG diagram', 'osteon Haversian system diagram', 'fracture healing stages diagram', 'micro-CT BV/TV Tb.Th nomenclature', 'critical size defect rat calvaria', 'scaffold pore size bone']
author: 'Jerry Hu'
date: 2026-10-24
cover: './cover.png'
category: 'guides'
tags: ['Publication Figures', 'Paper Writing', 'Publishing', 'Biomaterials']
locale: 'en'
draft: false
---

> **Quick answer:** Reviewers in bone and biomaterials spot a wrong schematic at a glance. These are the most common mistakes:
> - An **osteoclast** with a single nucleus, or with its ruffled border not facing the bone.
> - An **osteoblast** with no osteoid between it and the bone.
> - A **long bone** whose marrow cavity runs into the epiphyses.
> - A **growth plate** with its zones in the wrong order.
> - **OPG** drawn as a membrane receptor. It is a secreted decoy receptor.
>
> This guide shows how to draw each structure correctly, plus the standard micro-CT (BV/TV, Tb.Th, …) and histomorphometry abbreviations, all backed by classic papers in the field. There are also [three free icons](/downloads/bone-illustration-sample.zip) to try.

## Why bone-materials figures go wrong so often

Researchers with a materials background who move into bone regeneration often get stuck on the "biology half" of the figure. Scaffolds, processing and characterisation are familiar, but the cells and tissue on the right side of the graphical abstract end up patched together from the internet. Two problems follow:

- **Inconsistent style**: the cells are drawn one way, the bone another, the scaffold a third, and the figure looks like a collage.
- **Wrong scientific details**: cell shapes, orientations or the order of events are wrong. Some reviewer will be a bone biologist, and such errors make them doubt that the authors understand the biology.

Below, structure by structure, is what each drawing must show.

## 1. Three bone cells: make them distinguishable

![Osteoblast, osteocyte and osteoclast schematics, each with the features that must be shown.](./bone-cells.png)

*Key features of the three bone cells. Icons from the Bone & Biomaterials Illustration Kit.*

**Osteoblast**
- Cuboidal cells in a row on the bone surface.
- Between the cells and the mineralised bone, a layer of **osteoid**, the not-yet-mineralised collagen matrix. This is the visual proof that it is forming bone.
- Derived from **mesenchymal stem cells (MSCs)**. The lineage runs MSC → osteoprogenitor → pre-osteoblast → osteoblast. From there a cell becomes embedded as an osteocyte, flattens into a bone lining cell, or undergoes apoptosis.

**Osteocyte**
- Embedded in mineralised matrix inside a **lacuna**.
- Many dendritic processes run through **canaliculi**, forming a network with other osteocytes and with the bone surface.
- Osteocytes are not passive filler. Bonewald's classic *JBMR* review notes that they make up 90–95% of all bone cells, regulate osteoblast and osteoclast activity, and act as endocrine cells [3]. Drawing them as a signalling source in a mechanism figure is justified.

**Osteoclast**: the most frequently mis-drawn cell. Teitelbaum's review in *Science* describes its key structures [1]:
- **Multinucleated**: it forms by fusion of mononuclear precursors, so draw three or more nuclei. One nucleus is simply wrong.
- **Sealing zone**: an actin ring that attaches the cell to the bone and seals off the space underneath.
- **Ruffled border**: inside the sealing zone, on the side **facing the bone**, the membrane folds into many finger-like projections that secrete acid and proteases.
- **Resorption pit (Howship's lacuna)**: the cavity dug out beneath the cell.

A common conceptual error: **osteoclasts do not come from MSCs**. They are haematopoietic, derived from monocyte/macrophage precursors [1, 2]. A lineage diagram showing "MSC → osteoclast" will be flagged.

## 2. RANKL / RANK / OPG: which is on a membrane, which is free

Almost every bone-remodelling mechanism figure includes these three molecules. Boyle, Simonet and Lacey summarise their relationship in *Nature* [2]:

| Molecule | Where | Role |
|---|---|---|
| **RANKL** | **On the membrane** of osteoblast-lineage cells, osteocytes and stromal cells (also a soluble form) | Binds RANK, triggers osteoclast differentiation and activation |
| **RANK** | **On the membrane** of osteoclast precursors | The receptor for RANKL |
| **OPG** | **Secreted** by osteoblast-lineage cells; free in solution | **Decoy receptor**: binds RANKL first, so RANKL cannot reach RANK |

OPG was reported by Simonet et al. in *Cell* in 1997: mice overexpressing OPG had markedly increased bone density [6].

What matters in the drawing:
- **Don't put OPG on a membrane.** It is a soluble protein; draw it as a separate molecule clasping RANKL.
- **Use a T-bar (⊣) for inhibition** and an arrow for activation.
- State in the caption that the RANKL/OPG ratio sets the direction of resorption.

![Bone-remodelling coupling graphical-abstract layout: on the left, a remodelling unit with osteoclasts resorbing at the front and osteoblasts forming osteoid behind; on the right, RANKL/RANK/OPG, with RANKL engaging RANK (activation) and OPG clasping RANKL (blocked).](./osteoblast-osteoclast-coupling.png)

*Layout for remodelling coupling. Left: the remodelling unit, osteoclasts at the front and osteoblasts behind. Right: RANKL/RANK/OPG.*

## 3. Long bone, osteon, growth plate: position and order

![Long-bone section, osteon and growth plate schematics, each with the features that must be shown.](./bone-anatomy.png)

**Long bone in section**
- **The marrow cavity is confined to the diaphysis.** The epiphyses and metaphyses are filled with **trabecular (spongy) bone** under a thin cortical shell. Many schematics draw the cavity bulging all the way to the joint surface, which is wrong.
- The diaphysis has **thick cortical bone**, joint surfaces carry **articular cartilage**, and the outside is covered by **periosteum**.
- In adults the growth plate has closed and only an **epiphyseal line** remains.

**Osteon (Haversian system)**
- **Concentric lamellae** around a central **Haversian canal** containing an artery, a vein and a nerve.
- Osteocyte lacunae sit between the lamellae, with canaliculi radiating.
- **Volkmann's canals** run roughly perpendicular or oblique, linking Haversian canals with each other and with the periosteum and endosteum.

**Growth plate**: from the epiphysis towards the metaphysis, the order is:
1. **Resting zone**: small, scattered chondrocytes.
2. **Proliferative zone**: flattened chondrocytes stacked in longitudinal columns.
3. **Hypertrophic zone**: markedly enlarged chondrocytes.
4. **Calcification / ossification zone**: vascular invasion and primary spongiosa.

Kronenberg's *Nature* review explains this sequence and its PTHrP–Ihh feedback loop [4]. A reversed order, or a proliferative zone without columns, is an obvious error.

## 4. Fracture healing: four stages, in order

![The four stages of fracture healing: haematoma, soft callus, hard callus and remodelling, each labelled with the main events and time scale.](./fracture-healing.png)

Einhorn and Gerstenfeld's review in *Nature Reviews Rheumatology* describes the mechanisms of fracture repair and notes that about 10% of fractures do not heal normally, one of the main motivations for bone-regeneration materials [5]. The schematic should show four stages:

1. **Haematoma and inflammation**: a clot fills the gap and inflammatory cells arrive.
2. **Soft callus**: fibrocartilage bridges the fragments.
3. **Hard callus**: cartilage is replaced by woven bone (endochondral ossification), with intramembranous ossification under the periosteum.
4. **Remodelling**: woven bone is converted to lamellar bone and the cortex and marrow cavity are restored.

Time scales depend on species, site and fixation. Show the **order** in the figure and put the days or weeks in the text, with a reference.

## 5. The hierarchical structure of bone: the materials scientist's favourite

Weiner and Wagner, in *Annual Review of Materials Science*, describe bone as a multilevel structure from nanometres to centimetres [7]:
- collagen molecules and hydroxyapatite crystals
- mineralised collagen fibrils
- fibrils arranged into lamellae
- osteons and trabeculae
- the whole bone

Papers on bioinspired materials and composite scaffolds often open with this "zooming in" figure.

![Hierarchical-structure layout: whole bone, osteon, mineralised collagen fibril, and collagen plus hydroxyapatite, four panels zooming in, each with its length scale.](./hierarchical-structure.png)

What matters in this figure:
- **Label the length scale at every level**, for example cm, ~100 µm, ~100 nm, 1–100 nm.
- Each zoom box should come from a **specific place** in the previous level, not appear out of nowhere.
- The mineralised fibril should show **apatite platelets aligned along the fibril**. This is the source of bone's toughness, and what many bioinspired materials try to copy.

## 6. Scaffolds and defect models: the schematic must match the experiment

**Scaffold pore size**
- Karageorgiou and Kaplan's classic *Biomaterials* review puts the minimum pore size at about 100 µm, given cell size, migration and transport, and recommends **pores above 300 µm** for better new-bone and capillary formation [8].
- If your schematic emphasises "large interconnected pores", back it up with pore sizes measured by SEM or micro-CT.

**Critical-size defect**
- Definition: the smallest defect that **does not heal on its own** during the study, as defined by Schmitz and Hollinger [9].
- The most common model is an **8 mm** circular defect in the rat calvaria. Spicer et al. describe the full surgical and evaluation protocol in *Nature Protocols* [10].
- The defect site, shape and fixation in your schematic must match the experiment. Calvarial defects usually need no fixation; a femoral segmental defect must show a plate or nail.

![Four-step graphical-abstract layout: 3D-printed scaffold, implantation into a defect, bone regeneration and the micro-CT result.](./scaffold-to-bone.png)

*The most common graphical abstract in bone-materials papers: scaffold → implantation → regeneration → micro-CT quantification.*

## 7. Standard abbreviations for micro-CT and histology

Quantitative labels in graphical abstracts and result figures should use the standard abbreviations and units, not invented ones.

**Micro-CT**, following Bouxsein et al.'s guidelines for rodent micro-CT in *JBMR* [11]:

| Abbreviation | Meaning | Unit |
|---|---|---|
| BV/TV | Bone volume fraction | % |
| Tb.Th | Trabecular thickness | mm or µm |
| Tb.N | Trabecular number | 1/mm |
| Tb.Sp | Trabecular separation | mm or µm |
| Ct.Th | Cortical thickness | mm or µm |
| BMD / TMD | Bone / tissue mineral density | mg HA/cm³ |

The same guidelines ask you to report in the Methods:
- the voxel size
- the X-ray tube voltage
- how the threshold was chosen
- the location and size of the volume of interest (VOI)

A common approach in bone-materials papers is a cylindrical VOI over the defect, with BV/TV of new bone calculated inside it.

**Histomorphometry**, following the 2012 update of the ASBMR nomenclature committee [12], for example:

| Abbreviation | Meaning |
|---|---|
| N.Oc/B.Pm | Osteoclast number per bone perimeter |
| Oc.S/BS | Osteoclast surface per bone surface |
| OV/BV | Osteoid volume per bone volume |
| MAR | Mineral apposition rate (double label) |

Use the same abbreviations in the figures and the captions.

## 8. Details that make the figure look professional

- **Give each cell type one colour and shape across the whole paper.** For example, osteoblasts always lilac-blue, osteoclasts always magenta, MSCs always teal, in the graphical abstract, the mechanism figure and the supplementary information.
- **Add "schematic, not to scale"**: cells and scaffold pores can't be drawn to scale in a schematic, so say so in the caption.
- **Use arrows for only two meanings**: a solid arrow for "becomes" or "promotes", a T-bar for "inhibits". Don't use three kinds of arrows with different meanings in one figure.
- **Real images need scale bars**: histology, SEM and micro-CT reconstructions all need one. Schematics don't.
- **Follow the journal's size rules**: for graphical-abstract sizes and export, see [How to make a graphical abstract for a materials paper](/en/guides/materials-graphical-abstract/).

## Checklist before submission

- Osteoclast: multinucleated, sealing zone, ruffled border facing the bone, resorption pit; derived from the monocyte/macrophage lineage.
- Osteoblast: on the bone surface with osteoid underneath; derived from MSCs.
- Osteocyte: in a lacuna, with processes in canaliculi.
- OPG drawn as a free decoy receptor, not on a membrane; inhibition shown with a T-bar.
- Long bone: marrow cavity only in the diaphysis, trabecular bone at the ends.
- Growth plate order: resting → proliferative (columns) → hypertrophic → calcification/ossification.
- Fracture healing order: haematoma → soft callus → hard callus → remodelling.
- Defect model and fixation match the experiment; sizes in the text.
- Micro-CT and histomorphometry use standard abbreviations and units.
- One colour per cell type throughout; caption says "schematic, not to scale".

Related: [How to make a graphical abstract](/en/guides/materials-graphical-abstract/), [Colour in scientific figures](/en/guides/scientific-figure-colours/) and [Error bars and bar charts](/en/guides/error-bars-bar-charts/).

## References

1. S. L. Teitelbaum, "Bone resorption by osteoclasts," *Science* **289**, 1504–1508 (2000). [doi:10.1126/science.289.5484.1504](https://doi.org/10.1126/science.289.5484.1504)
2. W. J. Boyle, W. S. Simonet, D. L. Lacey, "Osteoclast differentiation and activation," *Nature* **423**, 337–342 (2003). [doi:10.1038/nature01658](https://doi.org/10.1038/nature01658)
3. L. F. Bonewald, "The amazing osteocyte," *Journal of Bone and Mineral Research* **26**(2), 229–238 (2011). [doi:10.1002/jbmr.320](https://doi.org/10.1002/jbmr.320)
4. H. M. Kronenberg, "Developmental regulation of the growth plate," *Nature* **423**, 332–336 (2003). [doi:10.1038/nature01657](https://doi.org/10.1038/nature01657)
5. T. A. Einhorn, L. C. Gerstenfeld, "Fracture healing: mechanisms and interventions," *Nature Reviews Rheumatology* **11**, 45–54 (2015). [doi:10.1038/nrrheum.2014.164](https://doi.org/10.1038/nrrheum.2014.164)
6. W. S. Simonet *et al.*, "Osteoprotegerin: a novel secreted protein involved in the regulation of bone density," *Cell* **89**, 309–319 (1997). [doi:10.1016/S0092-8674(00)80209-3](https://doi.org/10.1016/S0092-8674(00)80209-3)
7. S. Weiner, H. D. Wagner, "The material bone: structure–mechanical function relations," *Annual Review of Materials Science* **28**, 271–298 (1998). [doi:10.1146/annurev.matsci.28.1.271](https://doi.org/10.1146/annurev.matsci.28.1.271)
8. V. Karageorgiou, D. Kaplan, "Porosity of 3D biomaterial scaffolds and osteogenesis," *Biomaterials* **26**, 5474–5491 (2005). [doi:10.1016/j.biomaterials.2005.02.002](https://doi.org/10.1016/j.biomaterials.2005.02.002)
9. J. P. Schmitz, J. O. Hollinger, "The critical size defect as an experimental model for craniomandibulofacial nonunions," *Clinical Orthopaedics and Related Research* **205**, 299–308 (1986). [doi:10.1097/00003086-198604000-00036](https://doi.org/10.1097/00003086-198604000-00036)
10. P. P. Spicer *et al.*, "Evaluation of bone regeneration using the rat critical size calvarial defect," *Nature Protocols* **7**, 1918–1929 (2012). [doi:10.1038/nprot.2012.113](https://doi.org/10.1038/nprot.2012.113)
11. M. L. Bouxsein *et al.*, "Guidelines for assessment of bone microstructure in rodents using micro-computed tomography," *Journal of Bone and Mineral Research* **25**(7), 1468–1486 (2010). [doi:10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)
12. D. W. Dempster *et al.*, "Standardized nomenclature, symbols, and units for bone histomorphometry: a 2012 update of the report of the ASBMR Histomorphometry Nomenclature Committee," *Journal of Bone and Mineral Research* **28**(1), 2–17 (2013). [doi:10.1002/jbmr.1805](https://doi.org/10.1002/jbmr.1805)

---

**Don't start from a blank slide:** the [Bone & Biomaterials Illustration Kit](/en/shop/) has 110 original bone and biomaterials icons (SVG + PNG) in a soft-gradient style, with cells, tissue, grafts, implants and animal models all drawn alike:
- every point in this guide is already drawn correctly: multinucleated osteoclasts, osteoid, osteons, growth plate, the four healing stages, RANKL/RANK/OPG;
- **10 bone-specific graphical-abstract layouts**, each in Elsevier, ACS, RSC and 16:9 sizes;
- a guide with bone-biology reference pages.

From $14.99. If you also need materials-science icons, the MatSci Schematic Kit + Bone Kit bundle covers both.

- **Free sample**: [download three icons](/downloads/bone-illustration-sample.zip) (MSC, trabecular block, 3D-printed scaffold) as SVG and PNG.
