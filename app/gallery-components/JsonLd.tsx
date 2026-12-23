/** Escape HTML-breaking characters in CMS and artwork data before embedding. */
export default function JsonLd({data}:{data:object}){
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}
