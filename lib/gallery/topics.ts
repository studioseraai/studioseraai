import type {Artwork} from './types';
export const topics=[
 {slug:'oil-paintings',name:'Oil Paintings',query:'Oil paintings Pakistan',field:'medium',pattern:/\boil\b/i,description:'Explore original oil paintings from Studio Seraai’s published collection, from expressive brushwork to richly layered colour. Compare works by different artists, their recorded surfaces and dimensions, and inquire about the pieces that interest you.'},
 {slug:'acrylic-paintings',name:'Acrylic Paintings',query:'Acrylic paintings Pakistan',field:'medium',pattern:/\bacrylic\b/i,description:'Discover paintings made with acrylic in our collection. Explore graphic compositions, expressive colour and a variety of recorded surfaces and sizes, then contact the gallery for artwork details and availability.'},
 {slug:'watercolour-art',name:'Watercolour Art',query:'Watercolour paintings Pakistan',field:'medium',pattern:/\bwater\s*colou?r\b/i,description:'Browse watercolour artworks in the Studio Seraai collection, including delicate transparent colour and detailed works on paper and wasli where recorded. View each artwork to learn about its artist, surface and dimensions.'},
 {slug:'abstract-art',name:'Abstract Art',query:'Abstract paintings Pakistan',field:'style',pattern:/\babstract\b/i,description:'Discover works catalogued as abstract art at Studio Seraai. Explore compositions that approach colour, gesture, form and texture in different ways, and consider how each original work might inhabit your space.'},
 {slug:'calligraphy',name:'Calligraphy Art',query:'Islamic calligraphy Pakistan',field:'style',pattern:/calligraph|quranic/i,description:'Explore calligraphic artworks from the Studio Seraai collection. Discover the ways artists work with lettering, rhythm and composition across different mediums and surfaces; view the artwork record for individual details.'},
 {slug:'landscape-paintings',name:'Landscape Paintings',query:'Landscape paintings Pakistan',field:'style',pattern:/\blandscape\b/i,description:'Explore artworks catalogued as landscapes at Studio Seraai, from interpretations of natural environments to imagined places. Browse recorded artwork details and contact the gallery about works you would like to view.'}
] as const;
export type Topic=(typeof topics)[number];
export const topicPath=(topic:Topic)=>'/collections/topic/'+topic.slug;
export function topicWorks(topic:Topic,artworks:Artwork[]){
 return artworks.filter(a=>topic.field==='medium'?topic.pattern.test(a.medium||''):topic.pattern.test([a.style,a.theme,a.title].filter(Boolean).join(' ')));
}
