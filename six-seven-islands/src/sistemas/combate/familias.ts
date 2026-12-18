// Cada familia añade un acabado a la trayectoria y al gesto de la ficha original.
export const FAMILIAS = {
  corte: ['corte-de-ilusion', 'zarpa-de-bruma', 'tajo', 'naife', 'tabona', 'espolon-voltaico'],
  mordisco: ['dentellada', 'colmillo-sombrio', 'tenaza-de-quitina', 'mandibula-de-escarabajo', 'colmillo-venenoso', 'mordida-montanera'],
  ondas: ['silbo', 'algarabia', 'estruendo', 'barrito', 'alarido', 'lamento', 'tanido', 'eco-antiguo', 'voz-de-los-antiguos', 'chirrido-de-elitros'],
  arco: ['terronazo', 'pinazo', 'lapillo', 'cantazo', 'bomba-volcanica'],
  suelo: ['pisoton', 'temblor', 'socavon', 'columna-de-basalto'],
  brasas: ['soplo-de-brasas', 'rescoldo', 'colada', 'hoguera', 'fragua', 'eco-de-brasas'],
  caída: ['carambano', 'granizada', 'alud', 'lluvia-de-lava', 'yunque', 'caida-de-roque'],
  salpicadura: ['remojon', 'savia-de-drago', 'savia-toxica', 'leche-de-tabaiba', 'ponzona', 'cienaga-toxica', 'lixiviacion'],
  descarga: ['chispa', 'descarga', 'arco-voltaico', 'tormenta-seca', 'relampago'],
  viento: ['rafaga', 'ventolera', 'hoz-de-viento', 'alisio'],
  hielo: ['escarcha', 'aliento-gelido', 'helada-negra', 'glaciacion', 'permafrost'],
  polvo: ['arenazo', 'polvareda', 'polvo-de-picon', 'esporas-de-hoja', 'setas-del-delirio'],
  curación: ['respiro', 'remanso'],
  armadura: ['rodela'],
  brotes: ['monteverde', 'laurisilva', 'espina-de-tunera'],
} as const;

// La marca orienta la revisión del autor y no altera el combate.
const pendientes = new Set<string>([...FAMILIAS.curación, ...FAMILIAS.armadura, ...FAMILIAS.brotes, 'chispa', 'carambano', 'escarcha']);
export const pendienteDeRevision = (id: string) => pendientes.has(id);

export type Familia = keyof typeof FAMILIAS;
const porId = new Map<string, Familia>();
for (const familia of Object.keys(FAMILIAS) as Familia[]) {
  for (const id of FAMILIAS[familia]) porId.set(id, familia);
}
export const familiaDe = (id: string) => porId.get(id);

// Lluvia conserva su grupo de navegación, pero comparte fuego y postura con las brasas.
export const usaLlamas = (id: string) => familiaDe(id) === 'brasas' || id === 'lluvia-de-lava';
