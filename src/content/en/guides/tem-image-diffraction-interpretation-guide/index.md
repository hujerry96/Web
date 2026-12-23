---
title: 'TEM Explained: Optics, Reading Images and Diffraction, Sample Preparation and Limits'
seoTitle: 'How to Read TEM Images: SAED, HRTEM, Prep and Limits'
slug: 'tem-image-diffraction-interpretation-guide'
description: 'A working guide to TEM for materials researchers: the electron path, SAED indexing, HRTEM fringes, bright field, dark field and HAADF, then drop-casting, FIB and ion-milling artefacts, and beam damage. With multislice simulations, a runnable indexing script and a pre-session checklist.'
keywords: ['TEM image interpretation', 'how TEM works', 'SAED indexing', 'HRTEM lattice fringes', 'TEM sample preparation', 'FIB amorphous damage', 'electron beam damage', 'selected area electron diffraction', 'bright field dark field', 'HAADF STEM', 'TEM limitations']
author: 'Jerry Hu'
date: 2026-12-23
updated: 2026-12-23
cover: './cover.png'
category: 'guides'
tags: ['TEM', 'Electron microscopy', 'Diffraction', 'Materials characterisation']
locale: 'en'
draft: false
---

> **Quick answer:** Before reading a TEM figure, ask three things. **Is it an image or a diffraction pattern? Where does the contrast come from? How thick is the specimen, and how was it made?** Dark and bright can come from thickness, atomic number, crystal orientation or phase, and one image cannot tell you which. Bright dots in a lattice image are not necessarily atoms, and one d-spacing does not identify a phase. For a firm claim you need at least two d-spacings and the angle between them, plus composition or a second technique.

Take two HRTEM images of the same silicon crystal, in the same orientation, both 5 nm thick. The only difference is the objective lens defocus: 66 nm in one, 100 nm in the other. In the first, the bright dots are the gaps between atoms. In the second, they are pairs of atoms (top row below, middle and right).

Before you write "the atomic arrangement is clearly visible by HRTEM", you need to know which kind of image you have.

![Simulated HRTEM images of silicon along [110] for three thicknesses and three defocus values, with orange dots at the true atom positions. At 5 nm thickness and 66 nm underfocus the bright spots lie between atoms; at 100 nm underfocus they lie on the atom pairs; at 25 nm thickness only horizontal bands and oval spots remain and the atom pairs cannot be recognised.](./hrtem-defocus-thickness.png)

*Multislice calculation with [abTEM](https://doi.org/10.12688/openreseurope.13015.1): 200 kV, spherical aberration 1.2 mm, focal spread 4 nm, no thermal vibration or specimen tilt. Orange dots mark atom positions.*

This guide starts with the instrument, because every rule for reading the images follows from the electron path.

## The instrument: one machine, two kinds of picture

### Wavelength is not what limits resolution

The accelerating voltage sets the electron wavelength. With the relativistic correction:

| Voltage | Wavelength |
|---|---|
| 80 kV | 4.18 pm |
| 120 kV | 3.35 pm |
| 200 kV | 2.51 pm |
| 300 kV | 1.97 pm |

2.51 pm is about a hundredth of an interatomic distance, yet a 200 kV microscope without aberration correction has a point resolution of only about 0.2 nm. The objective lens is the reason. Magnetic lenses have spherical aberration, so electrons travelling further from the axis are focused too strongly. The point resolution is roughly

d ≈ 0.66 · Cs^(1/4) · λ^(3/4)

With Cs = 1.2 mm at 200 kV this gives 0.245 nm; with Cs = 0.5 mm, 0.197 nm. Reaching below one ångström takes an aberration corrector, which brings Cs close to zero.

So the first question about any microscope is what the Cs of its objective lens is, and whether it has a corrector. Fringes finer than the point resolution can still appear in an image, but their contrast cannot be read directly, for reasons given below.

### Imaging mode and diffraction mode

![TEM ray diagrams. Left, imaging mode: an objective aperture in the back focal plane passes only the direct beam, and the intermediate lens magnifies the first image plane onto the camera. Right, diffraction mode: a selected-area aperture sits in the first image plane, and the intermediate lens projects the back focal plane onto the camera as diffraction spots.](./imaging-vs-diffraction-mode.png)

Two planes below the objective lens matter:

- **Back focal plane:** electrons that left the specimen in the same direction meet at one point. This is the diffraction pattern.
- **First image plane:** electrons that left the same place on the specimen meet at one point. This is the image.

The camera shows whichever plane the intermediate lens is focused on. Switching modes changes only the current in that lens; the specimen does not move.

This also explains the two apertures:

- The **objective aperture** sits in the back focal plane and chooses which diffracted beams form the image. It controls **contrast**.
- The **selected-area aperture** sits in the first image plane and chooses which part of the specimen contributes to the pattern. It controls **area**.

The selected-area aperture acts on a magnified image. If the objective lens magnifies 50 times, a 10 µm aperture corresponds to 0.2 µm on the specimen. That is why SAED can rarely isolate a single 20 nm particle, and why nanobeam diffraction (NBD) exists.

## Where bright and dark come from

When something looks dark, first work out which kind of dark it is:

| Contrast | Why it is dark (or bright) | How to check |
|---|---|---|
| Mass–thickness | Thicker or heavier regions scatter more, so they are darker in bright field | Tilt a few degrees: contrast barely changes |
| Diffraction | A grain meets the Bragg condition and its electrons are stopped by the aperture | Tilt 1–2°: contrast jumps or swaps |
| Phase | Several beams interfere, giving fringes and lattice images | Change the defocus: fringe contrast reverses |
| Atomic number (HAADF-STEM) | Heavy elements scatter more to high angles, so they are bright | Compare thickness; add EDS |

A common misreading is to see a few very dark particles in bright field and call them a heavier second phase. In a single-phase polycrystal some grains are dark and some bright simply because of orientation. **Tilting and taking a second image** rules out most of these cases.

**Bright field (BF)** uses the direct beam. **Dark field (DF)** uses one diffracted beam, so everything that contributes to that beam lights up. That makes it good for finding precipitates and twins, or for picking one grain out of an overlapping group.

**HAADF** intensity rises with roughly the 1.6 to 2 power of atomic number ([EPFL lecture notes](https://www.epfl.ch/research/facilities/cime/wp-content/uploads/2019/02/Chapter-1-STEM.pdf)), and it also rises with thickness. A particle that is brighter in the middle is often just thicker there, so this alone does not show a core–shell structure.

### What crystal defects look like

- **Thickness fringes:** bright and dark bands following lines of equal thickness, clearest at wedge edges and around holes.
- **Bend contours:** broad, diffuse dark bands that sweep across the specimen when you tilt. Real defects stay where they are.
- **Dislocations:** thin lines. Image with different diffraction vectors g and some will make the line disappear; the **g·b = 0** condition then gives the Burgers vector b. A single bright-field image cannot tell you the dislocation type, and it undercounts the density.
- **Twins:** two sets of diffraction spots mirrored across one plane. Straight bands in the image are not enough.
- **Stacking faults:** parallel fringes when inclined, sometimes with streaks through the diffraction spots.

## Reading a diffraction pattern

### First glance: spots, rings or a halo

![Four simulated electron diffraction patterns. Top left: one gold crystal along [011], a regular array of spots with 200 and 1-11 labelled and an angle of 54.7 degrees between them. Top right: a dozen crystals, scattered spots. Bottom left: thousands of nanocrystals, continuous rings labelled 111, 200, 220 and 311. Bottom right: amorphous, broad diffuse halos.](./saed-pattern-types.png)

*Kinematic calculation for gold; the amorphous pattern uses a random packing model.*

| Pattern | What it means |
|---|---|
| Regular array of spots | One crystal in the aperture, or several with the same orientation |
| Scattered spots, loosely on circles | A few to a few dozen crystals |
| Continuous thin rings | Many small, randomly oriented grains |
| Rings broken into arcs | Texture (preferred orientation) |
| Broad diffuse halos | Amorphous, or grains of only 1–2 nm |

Two cautions. The carbon film is itself amorphous and adds a halo, so **record a pattern from bare film first** as a control. And spots can coexist with a halo: the specimen may be partly crystalline, or a crystal may be wrapped in an amorphous layer left by FIB milling.

### Ring patterns: use ratios to find the lattice

Camera length L, wavelength λ, ring radius R and spacing d are related by

R · d = λ · L

Camera software now usually works in reciprocal units (1/nm), so **d = 1 / radius**. Software often reports the diameter. Forget to halve it and every d-spacing is wrong by exactly a factor of two. The mistake is common and easy to check for.

For cubic crystals 1/d² is proportional to N = h² + k² + l², so the ratios of the squared radii reveal the lattice type:

| Lattice | Allowed N |
|---|---|
| Simple cubic | 1, 2, 3, 4, 5, 6, 8… |
| Body-centred (bcc) | 2, 4, 6, 8, 10, 12, 14… |
| Face-centred (fcc) | 3, 4, 8, 11, 12, 16… |
| Diamond | 3, 8, 11, 16, 19… |

Divide the bcc row by 2 and you get 1, 2, 3, 4, 5, 6, **7**, which differs from simple cubic only at the seventh ring. With four or five rings, hold off on a conclusion.

```python
import numpy as np

diameter = np.array([8.50, 9.81, 13.87, 16.28])  # ring diameters, 1/nm
N = np.array([3, 4, 8, 11])                      # fcc: 111, 200, 220, 311

d = 2 / diameter                                 # nm; 2 because diameter, not radius
print('d (nm):   ', d.round(4))
print('ratio x3: ', (3 * (diameter / diameter[0])**2).round(2))
a = d * np.sqrt(N)
print('a (nm):   ', a.round(4), ' mean %.4f' % a.mean())
```

```text
d (nm):    [0.2353 0.2039 0.1442 0.1229]
ratio x3:  [ 3.    4.    7.99 11.01]
a (nm):    [0.4075 0.4077 0.4078 0.4074]  mean 0.4076
```

The ratios are 3 : 4 : 8 : 11, so the lattice is fcc, and all four rings give the same lattice parameter, so the indexing is self-consistent. The mean of 0.4076 nm agrees with gold at 0.4078 nm.

But d(111) is 0.2359 nm for silver and 0.2355 nm for gold, a difference of 0.2%. The error in camera length is usually much larger: [one SAED calibration study](https://pmc.ncbi.nlm.nih.gov/articles/PMC10087671/) quotes 1.5% as typical, and reached 0.1% only after controlling specimen height and lens currents and correcting for elliptical distortion. **This pattern cannot tell gold from silver. EDS can.**

For better accuracy, record gold or another standard at the same camera length and specimen height, and use it to work out λL.

### Spot patterns: two lengths and an angle

1. Measure from the centre to the two nearest spots that are not in line. This gives d₁, d₂ and the angle between them.
2. Find (hkl) pairs that fit, using data for the candidate phases.
3. Calculate the angle between those two (hkl) and compare it with the measured one.
4. Every other spot must be a sum or difference of these two vectors.
5. The cross product of the two vectors gives the zone axis.
6. Simulate the whole pattern and compare, including **spots that should be there and are not**.

In the figure above, 200 and 1-11 have d-spacings of 0.204 and 0.236 nm, the angle is 54.7°, and the zone axis is [011].

The angle matters. Iron oxides show why:

| Phase | Plane | d (nm) |
|---|---|---|
| Fe₃O₄ | 311 | 0.253 |
| γ-Fe₂O₃ | 311 | 0.252 |
| α-Fe₂O₃ | 110 | 0.252 |

A measured 0.252 nm fits all three. To rule α-Fe₂O₃ in or out, look for spacings only it has, 0.368 nm (012) and 0.270 nm (104), or for the 0.297 nm (220) that only the spinel structures have. Fe₃O₄ and γ-Fe₂O₃ differ in lattice parameter by only about 0.5%, which routine TEM diffraction rarely resolves. Use EELS, Mössbauer spectroscopy or careful XRD.

### Spots that should not be there

In silicon the 002 reflection is forbidden: its kinematic intensity is zero. A multislice calculation along [110] gives this intensity relative to the direct beam:

| Thickness | I(002) / I(000) |
|---|---|
| 5 nm | 0.0001 |
| 10 nm | 0.007 |
| 25 nm | 0.027 |
| 50 nm | 0.12 |

Electrons interact strongly with matter. An electron diffracted by 1-11 can be diffracted again by -111, and the sum lands on 002. This is double diffraction. When you see a forbidden spot, think of thickness before you think of a superlattice or a new phase. **Tilt about that row of spots** to remove the other paths, and a double-diffraction spot will fade or vanish.

For the same reason, relative spot intensities in electron diffraction cannot be compared with a reference card the way XRD intensities can.

## HRTEM: measure the fringes, but do not assume the dots are atoms

### The objective lens reverses the contrast of some spacings

![Contrast transfer function at 200 kV and Cs 1.2 mm. At 66 nm underfocus the curve stays negative from about 1 to 4 per nanometre; at 100 nm underfocus it is positive at the silicon 111 position. Beyond about 4.2 per nanometre both curves oscillate rapidly.](./contrast-transfer-function.png)

The lens does not transfer all spacings equally, and the contrast transfer function describes how. Negative means atoms appear dark, positive means the contrast is reversed, and zero means that spacing is invisible.

- At 66 nm underfocus (the Scherzer condition) the sign is constant out to 4.2 nm⁻¹, so spacings above 0.24 nm can be read consistently.
- At 100 nm underfocus the curve is positive at silicon 111, and the contrast is reversed.
- Beyond the first zero the curve oscillates rapidly. The atoms in a silicon pair are only 0.136 nm apart, so this microscope cannot separate them. One bright dot is at best one pair.

The curve applies only to very thin specimens. As thickness grows, as in the bottom row of the first figure, even these defocus rules stop working and you have to compare with simulations.

### Measuring d-spacings properly

- **Measure across ten or more fringes and average.** Do not measure one gap.
- **Find the period with an FFT, and calibrate on a known lattice.** For a 10 nm wide region, one FFT pixel is 0.1 nm⁻¹. At d = 0.235 nm, one pixel is a 2.4% error.
- **Fringes in small particles can mislead.** Malm and O'Keefe simulated a 561-atom palladium particle and found that [tilting produces fringes with no simple relation to the crystal structure](https://doi.org/10.1016/S0304-3991(97)00005-3). "Lattice spacings" measured from them are wrong, and a perfect particle can look bent or twinned.
- **Do not claim 1% strain from it.** Another simulation study found that even with aberration-corrected HRTEM, surface strain in nanoparticles carries [absolute errors of at least 1–2%](https://pmc.ncbi.nlm.nih.gov/articles/PMC5656738/).

FFTs are often used as if they were diffraction patterns. An FFT is a frequency analysis of the image. It inherits the effects of defocus and aberration, the strength of its spots has no structural meaning, and spacings the lens did not transfer are missing altogether. Label it "FFT" in the paper, not SAED.

### Misidentification on a large scale

The solar-cell perovskite MAPbI₃ starts to decompose into PbI₂ and Pb at a total dose of about 150 e⁻/Å². Ordinary HRTEM uses 800–2,000 e⁻/Å² per second, so it passes that point in under 0.2 s. [A paper reviewing these errors](https://arxiv.org/abs/2009.04086) argues that many published "perovskite lattice images" show decomposition products. One of the clues was that **expected lattice planes were missing**.

## Looks like A, could be B

| You see | You might write | It could also be | How to tell |
|---|---|---|---|
| Regular fringes with a large spacing | Superlattice, layered structure | Moiré fringes from two overlapping crystals | Calculate d₁d₂/\|d₁−d₂\|; look for matching spots in SAED |
| Amorphous rim around a grain | Amorphous shell, SEI | FIB damage, carbon contamination, or made by the beam | Change the preparation; image the same place again minutes later |
| Clustered particles | The sample is agglomerated | Pulled together by surface tension while drying | DLS, cryo-TEM, or a different solvent and concentration |
| Bright dots or voids in particles | Pores, hollow structure | Beam damage, thickness variation | Repeat at low dose; compare first and last frames |
| Cu in the EDS spectrum | Copper impurity | Stray signal from the grid or holder | Use a Ni, Mo or Au grid; measure an empty area nearby |
| Dark particles in bright field | Heavy-element precipitates | Grains that happen to diffract strongly | Tilt 1–2°; take HAADF |

As a Moiré example, overlapping parallel planes of 0.200 nm and 0.210 nm give 4.2 nm fringes. Two identical sets of 0.200 nm planes rotated by 5° give 2.3 nm fringes.

## Sample preparation: quality is decided before you reach the microscope

### Decide how thin it must be

The [EPFL preparation notes](https://www.epfl.ch/research/facilities/cime/wp-content/uploads/2019/02/Chapter-78-TEM-sample-preparation.pdf) give 10–200 nm depending on material and purpose. As a rough guide, conventional bright and dark field needs about 100 nm or less, EELS and STEM prefer under 50 nm, and HRTEM you intend to read directly needs a few nanometres to perhaps fifteen.

Thickness can be measured. The EELS log-ratio method uses t = λᵢ · ln(I_total / I_zero-loss). [Iakoubovskii and co-workers](https://doi.org/10.1002/jemt.20597) measured an inelastic mean free path of 142 ± 5 nm for silicon at 200 kV, so 50 nm of silicon has t/λᵢ of about 0.35.

### Choose the method by sample

| Sample | Method | Main artefacts |
|---|---|---|
| Nanopowders, colloids | Disperse and drop-cast on carbon film | Drying clusters, surfactant residue, picking areas that are too thick |
| Coarser powders | Crush and drop-cast, or embed and section | Defects from grinding, preferred orientation of cleavage planes |
| Bulk metals | Twin-jet electropolishing | Second phase dissolves first, surface oxide, hydrogen uptake in Ti |
| Ceramics, multilayer cross-sections | Mechanical polishing plus Ar ion milling | Amorphous layer, heating, phases thinning at different rates |
| Specific sites, devices, interfaces | FIB lift-out | Ga implantation, amorphous layer, curtaining |
| Polymers, biological and soft materials | (Cryo-)ultramicrotomy, 20–200 nm | Knife marks, compression, folds |
| Hydrated, lithium metal, beam-sensitive | Cryo preparation and cryo transfer | Ice, air exposure during transfer |

### Drop-casting powders: the simplest method, and easy to get wrong

1. Choose a volatile solvent that neither dissolves nor changes the sample, usually ethanol or isopropanol. Use dry solvent if it hydrolyses.
2. **Keep it very dilute.** The suspension should look almost clear with a slight tint. Too concentrated and the particles pile up, which is the most common way this fails.
3. Sonicate. Times from one minute upwards are used. Fragile flakes break more the longer you go, and that biases size statistics.
4. Let it settle briefly, take the upper liquid, place one drop on the grid and wick away the excess from the edge with filter paper.
5. Dry thoroughly before loading. Solvent and surfactant are major sources of contamination.
6. Prepare a blank grid with solvent only.

**Choose the film too.** Standard carbon film is 25–40 nm thick, which is fine for low-magnification sizing. For HRTEM use 4–5 nm ultrathin carbon, or particles overhanging the holes of a lacey or holey film. Do not use carbon film if you need to analyse carbon, or a copper grid if you need to analyse copper.

### FIB: the final voltage decides what you see

Gallium ions turn the surface amorphous. [A 2026 preprint](https://arxiv.org/abs/2610.09465) used electron ptychography to measure the amorphous layer on each side of silicon lamellae:

| Final milling voltage | Amorphous layer per side | Amorphous share of a 50 nm lamella (both sides) |
|---|---|---|
| 30 kV | 26.4 nm | Over 100%: no crystal left |
| 8 kV | 7.0 nm | 28% |
| 5 kV | 5.0 nm | 20% |
| 2 kV | 3.2 nm | 13% |

I calculated the right-hand column from the middle one. Two earlier measurements also found layers of about 20 nm at 30 kV ([Kelley et al., 2013](https://doi.org/10.1017/S1431927613006302); [Giannuzzi et al., 2005](https://doi.org/10.1017/S1431927605507797)). Other materials give different numbers but the same trend.

When you send a sample for FIB, check that:

- A protective layer goes on before cutting, with the part nearest the surface deposited by the electron beam so the ion beam does not damage it at the start.
- The final passes are at 5 kV and then 2 kV, at low angle, on both sides.
- You suspect the preparation first if an interface looks amorphous. The EPFL notes show one TiN layer that is polycrystalline after mechanical polishing and amorphous after FIB.
- Ga is used with care on aluminium alloys: [it collects at grain boundaries and embrittles them](https://arxiv.org/abs/2002.00992). Xe plasma FIB or cryo-FIB are alternatives.
- Titanium alloys are protected from hydrogen. Room-temperature FIB and electropolishing [can both form hydrides](https://doi.org/10.1038/s41467-019-08752-7); cryo-FIB avoids this.

### Electropolishing safety

Many recipes contain perchloric acid. **Mixtures of perchloric acid and acetic anhydride can explode.** A [metallography safety document](https://uwaterloo.ca/centre-advanced-materials-joining/sites/default/files/uploads/files/laboratory_safety_in_metallography_2.pdf) records a 1947 accident at a Los Angeles plant that killed 17 people and injured 150. Contact with organic material, heating and dried crystals are all dangerous. Without training and a suitable fume hood, do not mix it yourself, and do not follow a recipe you found online.

### Contamination

If the area under the beam slowly darkens and leaves a square, hydrocarbons are being fixed to the surface. STEM is especially prone to it. [Mitchell's comparison](https://doi.org/10.1016/j.micron.2015.03.013) of baking, cooling, plasma cleaning, UV/ozone and beam showering found that baking or plasma cleaning, followed by a beam shower where needed, works well. Beam showering does not suit beam-sensitive samples; consider cooling instead. Plasma also oxidises samples and etches carbon film, so keep it short.

## The limits of TEM

### You are looking at very little material

Two hundred 20 nm particles with a density of 5 g/cm³ weigh about 4 × 10⁻¹⁵ g in total. An XRD measurement on 0.1 g uses over 10¹³ times more.

TEM therefore answers "what is here?" well and "how much is in the batch?" badly. For phase purity and average crystallite size, pair it with XRD; the calculations are in [Scherrer and Williamson–Hall](/en/guides/xrd-scherrer-williamson-hall/). The two numbers often differ, and that is normal: XRD gives a volume-weighted coherent domain size, and TEM gives the outline of the particles you chose.

For size statistics, decide in advance where to take images, for example five fixed squares per grid, and do not pick the attractive ones. Report the number of particles, the distribution and the method. [ISO 21363:2020](https://www.iso.org/standard/70762.html) is the international standard for particle size distributions by TEM, and it has a section on how many to count.

### An image is a projection

Three dimensions are flattened into one plane. A disc seen edge-on is a rod, tubes and rods look alike, and you cannot tell whether a particle is on the surface or inside. To claim a shape, tilt to at least two angles. To claim an internal distribution, do electron tomography.

In a 100 nm foil with 10 nm grains, each electron passes through about ten of them, and the image is all of them stacked. "Grain boundaries" seen this way rarely mean anything.

### The beam changes the sample

There are two main kinds of damage, and they call for opposite responses:

- **Knock-on displacement:** the electron ejects an atom directly. It gets worse with voltage and has a threshold.
- **Radiolysis:** electronic excitation breaks bonds, with no clear threshold. It dominates in polymers, organics, zeolites and halides, and raising the voltage reduces it somewhat.

The maximum energy an electron can pass to an atom can be calculated directly:

| Element | 80 kV | 200 kV | 300 kV |
|---|---|---|---|
| Li | 27 eV | 76 eV | 123 eV |
| C | 15.8 eV | 43.7 eV | 70.9 eV |
| O | 11.8 eV | 32.8 eV | 53.2 eV |
| Si | 6.7 eV | 18.7 eV | 30.3 eV |
| Au | 1.0 eV | 2.7 eV | 4.3 eV |

Experiments on graphene show that [a perfect lattice survives knock-on damage at 80 kV, and that it begins a few kV higher](https://arxiv.org/abs/1203.2372). This is why carbon materials are often imaged at 80 kV or below.

Radiolysis depends on the accumulated dose (e⁻/Å²). Critical doses at 80–300 kV, from [a review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7661278/), are roughly:

| Material | Critical dose (e⁻/Å²) |
|---|---|
| Biological | 1–15 |
| Organic crystals | 0.2–120 |
| Zeolites, hydrated minerals | 100–600 |
| Transition metal oxides | Above 10⁷ |

In practice: focus on a neighbouring area, then move to a fresh one to record; make the first frame count; take a series at one place and watch whether the diffraction spots fade. Lithium metal hardly survives at room temperature, and [a 2017 cryo-EM study](https://doi.org/10.1126/science.aam6014) was the first to image it at atomic resolution.

### Other built-in limits

- **Light elements:** EDS cannot detect H or He, Li is extremely difficult, and C, N and O carry large quantification errors. Use EELS for light elements.
- **Vacuum:** for hydrated or volatile samples you see the dried state.
- **Magnetic samples:** the strong objective field can pull powder onto the pole piece, and it changes the magnetic domains. Always tell the facility staff beforehand.
- **Composition:** EDS without standards is semi-quantitative. Two decimal places, as in "Fe 34.27 at.%", mean nothing.

## Checklists for the session and the paper

**Tell the operator when booking:**

- [ ] The question I want answered, in one sentence, and what result would prove me wrong
- [ ] Composition, expected phases, and a CIF file or list of d-spacings
- [ ] Whether the sample is magnetic, hydrated, volatile, toxic, or sensitive to beam or air
- [ ] Preparation method, solvent, grid material and film type
- [ ] Modes needed: BF/DF, SAED, HRTEM, HAADF, EDS, EELS
- [ ] Whether a standard is needed to calibrate the camera length

**At the microscope:**

- [ ] Start with a low-magnification overview. Every high-magnification image can be located on it
- [ ] Save each SAED pattern with its matching image and mark the aperture position
- [ ] Record diffraction and EDS from bare carbon film
- [ ] Image one area again after a while to check for damage
- [ ] Keep the raw files (.dm3, .dm4, .emd), not only JPGs

**In the paper:**

- [ ] Microscope model, voltage, and whether it is aberration-corrected
- [ ] Preparation method; for FIB, the final milling voltage
- [ ] Number of particles measured and how they were chosen
- [ ] How SAED was calibrated; FFTs labelled as FFTs
- [ ] Dose rate and total dose for sensitive samples
- [ ] Clear scale bars, and no cropping to the one good corner

A sentence for the Experimental section you can adapt:

> TEM was performed on a [model] operated at 200 kV. Powders were dispersed in ethanol by sonication for [x] min and drop-cast onto ultrathin-carbon-coated Cu grids. The camera length was calibrated with a polycrystalline Au standard under the same lens conditions. Particle sizes were measured from [n] particles in [m] randomly selected grid squares.

For other instruments see [how to write the Experimental section](/en/guides/materials-paper-experimental-section/), for captions see [scientific figure captions](/en/guides/scientific-figure-captions/), and for image resolution see [journal figure size and DPI](/en/guides/journal-figure-size-dpi-guide/).

## FAQ

### What is the difference between TEM and SEM, and which should I use?

SEM scans a beam over the surface and shows morphology, and the sample need not be thin. TEM sends electrons through a thin specimen and shows internal structure, lattices and diffraction. For surface morphology or particles above about 50 nm, SEM is faster and covers more area. Use TEM when you need crystal structure, defects, interfaces or detail of a few nanometres.

### If I see lattice fringes, is my sample a single crystal?

It only shows that this spot is crystalline. Fringes mean the structure is periodic over the few to few tens of nanometres in view. To show that a whole particle or film is a single crystal, use diffraction that covers it or images from several places.

### Can I identify a phase from one d-spacing?

No. Many phases share a d-spacing within a 1–2% error. You need at least two spacings that are not in line plus the angle between them, or three or more rings, together with composition. The phase of the whole batch still needs XRD.

### Can SAED and FFT replace each other?

No. SAED is electron diffraction, usually from an area of several hundred nanometres or more. An FFT is a mathematical operation on an image. It can cover just a few nanometres but is affected by the lens and defocus. Use FFTs for local periodicity, and SAED or nanobeam diffraction for formal phase identification.

### How many particles should I count in TEM?

There is no single number. It depends on how broad the distribution is and how small a difference you want to detect. Watch whether the mean and standard deviation settle as you count, and stop when they do. Unbiased sampling matters more than the count: fix the positions in advance and report the total. For SEM images, the [particle analyzer](/en/guides/particle-analyzer-guide-en/) can help.

## Sources and further reading

The wavelengths, point resolutions, maximum energy transfers, Moiré spacings and mass estimate were calculated directly from formulas; the HRTEM images and 002 intensities come from abTEM multislice calculations. Sources were checked on 2026-12-23. For the papers by Malm and O'Keefe, Mitchell, Kelley and Giannuzzi, and the one in *Science*, I read the abstract or publicly available excerpts.

For systematic study, the standard textbook is Williams and Carter, [*Transmission Electron Microscopy*](https://doi.org/10.1007/978-0-387-76501-3).
