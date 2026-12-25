/**
 * DEMONSTRATION DATA ONLY. This is not the JNS Organics catalogue.
 *
 * Entries are common chemicals with public identifiers, used to show how the
 * directory behaves. Product codes are placeholders (DEMO-...), and no stock,
 * price, packaging or document claims are made. Replace with the approved list.
 */
import type { CategoryId } from './categories'
import type { Product } from './types'
import { slugify } from '../utils/formatters'

export const IS_DEMO_CATALOGUE = true

type Row = [name: string, cas: string, formula: string, mw: string, type: string, chemicalName: string, synonyms?: string[]]

const rows: Record<CategoryId, Row[]> = {
  industrial: [
    ['Acetic Acid', '64-19-7', 'C2H4O2', '60.05', 'Acid', 'Ethanoic acid', ['Glacial acetic acid']],
    ['Acetone', '67-64-1', 'C3H6O', '58.08', 'Solvent', 'Propan-2-one', ['Dimethyl ketone']],
    ['Hydrochloric Acid', '7647-01-0', 'HCl', '36.46', 'Acid', 'Hydrogen chloride solution', ['Muriatic acid']],
    ['Methanol', '67-56-1', 'CH4O', '32.04', 'Solvent', 'Methanol', ['Methyl alcohol']],
    ['Nitric Acid', '7697-37-2', 'HNO3', '63.01', 'Acid', 'Nitric acid'],
    ['Sodium Hydroxide', '1310-73-2', 'NaOH', '40.00', 'Base', 'Sodium hydroxide', ['Caustic soda', 'Lye']],
    ['Sulfuric Acid', '7664-93-9', 'H2SO4', '98.08', 'Acid', 'Sulfuric acid', ['Sulphuric acid']],
    ['Isopropyl Alcohol', '67-63-0', 'C3H8O', '60.10', 'Solvent', 'Propan-2-ol', ['IPA', 'Isopropanol']],
    ['Toluene', '108-88-3', 'C7H8', '92.14', 'Solvent', 'Methylbenzene', ['Toluol']],
    ['Urea', '57-13-6', 'CH4N2O', '60.06', 'Intermediate', 'Urea', ['Carbamide']],
  ],
  organic: [
    ['Acetonitrile', '75-05-8', 'C2H3N', '41.05', 'Solvent', 'Ethanenitrile', ['Methyl cyanide', 'ACN']],
    ['Aniline', '62-53-3', 'C6H7N', '93.13', 'Intermediate', 'Benzenamine', ['Phenylamine']],
    ['Benzaldehyde', '100-52-7', 'C7H6O', '106.12', 'Intermediate', 'Benzaldehyde'],
    ['Butyl Acetate', '123-86-4', 'C6H12O2', '116.16', 'Solvent', 'Butyl ethanoate'],
    ['Dichloromethane', '75-09-2', 'CH2Cl2', '84.93', 'Solvent', 'Dichloromethane', ['Methylene chloride', 'DCM']],
    ['N,N-Dimethylformamide', '68-12-2', 'C3H7NO', '73.09', 'Solvent', 'N,N-Dimethylmethanamide', ['DMF']],
    ['Ethyl Acetate', '141-78-6', 'C4H8O2', '88.11', 'Solvent', 'Ethyl ethanoate', ['EtOAc']],
    ['Glycerol', '56-81-5', 'C3H8O3', '92.09', 'Intermediate', 'Propane-1,2,3-triol', ['Glycerine']],
    ['Phenol', '108-95-2', 'C6H6O', '94.11', 'Intermediate', 'Phenol', ['Carbolic acid']],
    ['Pyridine', '110-86-1', 'C5H5N', '79.10', 'Reagent', 'Pyridine'],
    ['Tetrahydrofuran', '109-99-9', 'C4H8O', '72.11', 'Solvent', 'Oxolane', ['THF']],
    ['Triethylamine', '121-44-8', 'C6H15N', '101.19', 'Reagent', 'N,N-Diethylethanamine', ['TEA']],
  ],
  inorganic: [
    ['Ammonium Chloride', '12125-02-9', 'NH4Cl', '53.49', 'Salt', 'Ammonium chloride'],
    ['Calcium Chloride', '10043-52-4', 'CaCl2', '110.98', 'Salt', 'Calcium dichloride'],
    ['Cesium Carbonate', '534-17-8', 'Cs2CO3', '325.82', 'Base', 'Dicesium carbonate', ['Caesium carbonate']],
    ['Iodine', '7553-56-2', 'I2', '253.81', 'Reagent', 'Iodine'],
    ['Magnesium Sulfate', '7487-88-9', 'MgSO4', '120.37', 'Salt', 'Magnesium sulfate (anhydrous)'],
    ['Potassium Carbonate', '584-08-7', 'K2CO3', '138.21', 'Base', 'Dipotassium carbonate', ['Potash']],
    ['Potassium Permanganate', '7722-64-7', 'KMnO4', '158.03', 'Reagent', 'Potassium manganate(VII)'],
    ['Sodium Bicarbonate', '144-55-8', 'NaHCO3', '84.01', 'Salt', 'Sodium hydrogen carbonate'],
    ['Sodium Borohydride', '16940-66-2', 'NaBH4', '37.83', 'Reagent', 'Sodium tetrahydridoborate'],
    ['Zinc Oxide', '1314-13-2', 'ZnO', '81.38', 'Oxide', 'Zinc oxide'],
  ],
  'metal-catalysts': [
    ['Bis(triphenylphosphine)palladium(II) Dichloride', '13965-03-2', 'C36H30Cl2P2Pd', '701.90', 'Catalyst', 'Dichlorobis(triphenylphosphine)palladium(II)', ['PdCl2(PPh3)2']],
    ['Copper(I) Iodide', '7681-65-4', 'CuI', '190.45', 'Catalyst', 'Copper(I) iodide', ['Cuprous iodide']],
    ['Nickel(II) Chloride', '7718-54-9', 'NiCl2', '129.60', 'Catalyst', 'Nickel dichloride'],
    ['Palladium(II) Acetate', '3375-31-3', 'C4H6O4Pd', '224.51', 'Catalyst', 'Palladium diacetate', ['Pd(OAc)2']],
    ['Palladium(II) Chloride', '7647-10-1', 'PdCl2', '177.33', 'Catalyst', 'Palladium dichloride'],
    ['Platinum(IV) Oxide', '1314-15-4', 'PtO2', '227.08', 'Catalyst', 'Platinum dioxide', ["Adams' catalyst"]],
    ['Ruthenium(III) Chloride', '10049-08-8', 'RuCl3', '207.43', 'Catalyst', 'Ruthenium trichloride'],
    ['Tetrakis(triphenylphosphine)palladium(0)', '14221-01-3', 'C72H60P4Pd', '1155.56', 'Catalyst', 'Tetrakis(triphenylphosphine)palladium', ['Pd(PPh3)4']],
    ['XPhos Pd G3', '1445085-55-1', 'C46H62NO3PPdS', '846.45', 'Catalyst', 'XPhos palladacycle, third generation', ['XPhos G3 precatalyst']],
  ],
  specialty: [
    ['4-Dimethylaminopyridine', '1122-58-3', 'C7H10N2', '122.17', 'Catalyst', 'N,N-Dimethylpyridin-4-amine', ['DMAP']],
    ['1,1\'-Carbonyldiimidazole', '530-62-1', 'C7H6N4O', '162.15', 'Reagent', 'Di(1H-imidazol-1-yl)methanone', ['CDI']],
    ['HATU', '148893-10-1', 'C10H15F6N6OP', '380.23', 'Coupling Reagent', 'Azabenzotriazole uronium hexafluorophosphate'],
    ['Imidazole', '288-32-4', 'C3H4N2', '68.08', 'Intermediate', '1H-Imidazole'],
    ['N-Bromosuccinimide', '128-08-5', 'C4H4BrNO2', '177.98', 'Reagent', '1-Bromopyrrolidine-2,5-dione', ['NBS']],
    ['Triphenylphosphine', '603-35-0', 'C18H15P', '262.29', 'Ligand', 'Triphenylphosphane', ['PPh3']],
    ['Xantphos', '161265-03-8', 'C39H32OP2', '578.62', 'Ligand', '4,5-Bis(diphenylphosphino)-9,9-dimethylxanthene'],
  ],
}

const featuredNames = new Set(['XPhos Pd G3', 'Palladium(II) Acetate', 'Acetonitrile', 'Sodium Hydroxide'])
const prefix: Record<CategoryId, string> = { industrial: 'IN', organic: 'OR', inorganic: 'IO', 'metal-catalysts': 'MC', specialty: 'SP' }

export const products: Product[] = (Object.entries(rows) as [CategoryId, Row[]][]).flatMap(([category, list]) =>
  list.map(([name, casNumber, molecularFormula, molecularWeight, productType, chemicalName, synonyms], i) => ({
    id: `${prefix[category]}-${i + 1}`.toLowerCase(),
    slug: slugify(name),
    name,
    productCode: `DEMO-${prefix[category]}-${String(i + 1).padStart(3, '0')}`,
    casNumber,
    category,
    productType,
    chemicalName,
    synonyms,
    molecularFormula,
    molecularWeight,
    description: `${chemicalName} (${molecularFormula}). Demonstration entry; the approved description will come from the JNS Organics catalogue.`,
    featured: featuredNames.has(name),
  })),
)

export const findProduct = (slug: string) => products.find((p) => p.slug === slug)

export const relatedProducts = (product: Product, limit = 4) =>
  products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .sort((a, b) => Number(b.productType === product.productType) - Number(a.productType === product.productType))
    .slice(0, limit)
