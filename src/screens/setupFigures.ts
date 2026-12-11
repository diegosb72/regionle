import { BookFig, CountryFig } from '../lib/metricNames';
import { L } from '../lib/i18n';

/** The figures the games of the countries can be about, as the menu calls them. */
export const figLabel = (id: CountryFig): string => {
  switch (id) {
    case 'pop':
      return L('Población', 'Population');
    case 'area':
      return L('Superficie', 'Area');
    case 'density':
      return L('Densidad', 'Density');
    case 'life':
      return L('Esperanza de vida', 'Life expectancy');
    case 'gdp':
      return L('PIB por habitante', 'GDP per head');
    case 'age':
      return L('Edad mediana', 'Median age');
    case 'urban':
      return L('Población urbana', 'Urban population');
    case 'fert':
      return L('Hijos por mujer', 'Children per woman');
    case 'coast':
      return L('Costa', 'Coast');
    case 'high':
      return L('Punto más alto', 'Highest point');
  }
};

/** What each figure of The World Factbook is, in a line: not everybody knows what a median age is. */
export const figAbout = (id: BookFig): string => {
  switch (id) {
    case 'life':
      return L('Los años que se espera que viva quien nace ahora.', 'The years someone born now is expected to live.');
    case 'gdp':
      return L('Lo que produce el país en un año, repartido entre sus habitantes: en dólares de 2021, a igual poder de compra.', 'What the country makes in a year, shared among its people: in 2021 dollars, at equal buying power.');
    case 'age':
      return L('La edad que parte a la población en dos: la mitad es más joven y la otra mitad, mayor.', 'The age that splits the people in two: half are younger and half are older.');
    case 'urban':
      return L('La parte de la población que vive en ciudades.', 'The share of the people who live in towns and cities.');
    case 'fert':
      return L('Los hijos que tiene una mujer a lo largo de su vida, de media.', 'The children a woman has in her life, on average.');
    case 'coast':
      return L('Lo que mide la costa. Cuanto más de cerca se mide, más larga sale, y no todos los países la miden igual.', 'How long the coast is. The closer it is measured the longer it comes out, and not every country measures it alike.');
    case 'high':
      return L('La altitud del punto más alto del país.', 'The height of the highest point of the country.');
  }
};

