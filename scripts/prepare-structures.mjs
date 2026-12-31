// Draws a structure picture for each starter product into public/structures.
// Each drawing is made from a SMILES string and only written if its atoms match the catalogue's formula.
import { mkdirSync, writeFileSync } from 'node:fs'
import OCL from 'openchemlib'
import { runnerImport } from 'vite'

const PPh3 = '[P](c1ccccc1)(c1ccccc1)c1ccccc1'

/** Keyed by CAS number. */
const SMILES = {
  '64-19-7': 'CC(=O)O',
  '67-64-1': 'CC(C)=O',
  '7647-01-0': 'Cl',
  '67-56-1': 'CO',
  '7697-37-2': 'O[N+](=O)[O-]',
  '1310-73-2': '[Na+].[OH-]',
  '7664-93-9': 'OS(=O)(=O)O',
  '67-63-0': 'CC(C)O',
  '108-88-3': 'Cc1ccccc1',
  '57-13-6': 'NC(N)=O',
  '75-05-8': 'CC#N',
  '62-53-3': 'Nc1ccccc1',
  '100-52-7': 'O=Cc1ccccc1',
  '123-86-4': 'CCCCOC(C)=O',
  '75-09-2': 'ClCCl',
  '68-12-2': 'CN(C)C=O',
  '141-78-6': 'CCOC(C)=O',
  '56-81-5': 'OCC(O)CO',
  '108-95-2': 'Oc1ccccc1',
  '110-86-1': 'c1ccncc1',
  '109-99-9': 'C1CCOC1',
  '121-44-8': 'CCN(CC)CC',
  '12125-02-9': '[NH4+].[Cl-]',
  '10043-52-4': '[Cl-].[Ca+2].[Cl-]',
  '534-17-8': '[Cs+].[O-]C([O-])=O.[Cs+]',
  '7553-56-2': 'II',
  '7487-88-9': '[Mg+2].[O-]S([O-])(=O)=O',
  '584-08-7': '[K+].[O-]C([O-])=O.[K+]',
  '7722-64-7': '[K+].[O-][Mn](=O)(=O)=O',
  '144-55-8': '[Na+].OC([O-])=O',
  '16940-66-2': '[Na+].[BH4-]',
  '1314-13-2': 'O=[Zn]',
  '13965-03-2': `Cl[Pd](Cl)(${PPh3})${PPh3}`,
  '7681-65-4': '[Cu]I',
  '7718-54-9': 'Cl[Ni]Cl',
  '3375-31-3': 'CC(=O)O[Pd]OC(C)=O',
  '7647-10-1': 'Cl[Pd]Cl',
  '1314-15-4': 'O=[Pt]=O',
  '10049-08-8': 'Cl[Ru](Cl)Cl',
  '14221-01-3': `[Pd](${PPh3})(${PPh3})(${PPh3})${PPh3}`,
  '1445085-55-1': 'CC(C)c1cc(C(C)C)c(-c2ccccc2[P](C2CCCCC2)(C2CCCCC2)[Pd]2(OS(C)(=O)=O)[NH2]c3ccccc3-c3ccccc23)c(C(C)C)c1',
  '1122-58-3': 'CN(C)c1ccncc1',
  '530-62-1': 'O=C(n1ccnc1)n1ccnc1',
  '148893-10-1': 'CN(C)C(On1nnc2cccnc21)=[N+](C)C.F[P-](F)(F)(F)(F)F',
  '288-32-4': 'c1c[nH]cn1',
  '128-08-5': 'O=C1CCC(=O)N1Br',
  '603-35-0': 'c1ccc(cc1)P(c1ccccc1)c1ccccc1',
  '161265-03-8': 'CC1(C)c2cccc(P(c3ccccc3)c3ccccc3)c2Oc2c(P(c3ccccc3)c3ccccc3)cccc21',
}

/**
 * Bulky groups that would overlap when drawn atom by atom are written as chemists abbreviate them.
 * Each iodine atom stands for the next label in the list. With `cross`, the four groups are placed
 * left, right, above and below the metal, so their labels never collide.
 */
const SHORT = {
  '13965-03-2': { smiles: '[I][Pd]([I])(Cl)Cl', labels: ['PPh3', 'PPh3'], cross: true },
  '14221-01-3': { smiles: '[I][Pd]([I])([I])[I]', labels: ['PPh3', 'PPh3', 'PPh3', 'PPh3'], cross: true },
  '161265-03-8': { smiles: 'CC1(C)c2cccc([I])c2Oc2c([I])cccc21', labels: ['PPh2', 'PPh2'] },
  '1445085-55-1': { smiles: '[I][Pd]1([I])[NH2]c2ccccc2-c2ccccc12', labels: ['XPhos', 'OMs'] },
}

function abbreviate({ smiles, labels, cross }) {
  const molecule = OCL.Molecule.fromSmiles(smiles)
  const all = [...Array(molecule.getAllAtoms()).keys()]
  if (cross) {
    const metal = all.find((atom) => molecule.getAtomLabel(atom) === 'Pd')
    // In the order written: the first two ligands go left and right (trans), the others above and below.
    const places = [[-2.2, 0], [2.2, 0], [0, -1.5], [0, 1.5]]
    for (const atom of all) {
      const [x, y] = atom === metal ? [0, 0] : places.shift()
      molecule.setAtomX(atom, x)
      molecule.setAtomY(atom, y)
    }
  }
  const names = [...labels]
  for (const atom of all) if (molecule.getAtomLabel(atom) === 'I') molecule.setAtomCustomLabel(atom, names.shift())
  return molecule
}

/** Element counts, so formulas compare whatever order they are written in. */
const atoms = (formula) => {
  const count = {}
  for (const [, element, n] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) count[element] = (count[element] ?? 0) + Number(n || 1)
  return JSON.stringify(Object.entries(count).sort())
}

const { module } = await runnerImport('/src/data/products.ts')
mkdirSync('public/structures', { recursive: true })
let drawn = 0
for (const { name, casNumber, molecularFormula } of module.products) {
  const smiles = SMILES[casNumber]
  if (!smiles) { console.warn(`No structure for ${name}`); continue }
  const molecule = OCL.Molecule.fromSmiles(smiles)
  const found = molecule.getMolecularFormula().formula
  if (atoms(found) !== atoms(molecularFormula)) { console.error(`${name}: drawing is ${found}, catalogue says ${molecularFormula}`); process.exitCode = 1; continue }
  const picture = SHORT[casNumber] ? abbreviate(SHORT[casNumber]) : molecule
  const svg = picture.toSVG(640, 420, undefined, { autoCrop: true, autoCropMargin: 12, suppressChiralText: true, suppressESR: true, suppressCIPParity: true, noStereoProblem: true })
  writeFileSync(`public/structures/${casNumber}.svg`, svg)
  drawn++
}
console.log(`Drew ${drawn} of ${module.products.length} structures.`)
