import{j as e,r,x as w,t as F,g as M}from"./core-DAZLcMxk-20261202-r83-guide-r87.js";import{M as b}from"./guide-refinements-zdMR-g3s-20261202-r79-guide-r87.js";import{C as y}from"./check-M0u0DMIA-20261202-r79-guide-r87.js";function H({eyebrow:c,title:m,accent:t,description:o,aside:i}){return e.jsxs("section",{"data-loc":"client/src/components/guide/PageHeading.tsx:12",className:"page-heading",children:[e.jsxs("div",{"data-loc":"client/src/components/guide/PageHeading.tsx:13",className:"page-heading-copy",children:[e.jsxs("div",{"data-loc":"client/src/components/guide/PageHeading.tsx:14",className:"eyebrow",children:[e.jsx("span",{"data-loc":"client/src/components/guide/PageHeading.tsx:14",className:"eyebrow-dot"}),c]}),e.jsxs("h1",{"data-loc":"client/src/components/guide/PageHeading.tsx:15",children:[m,t&&e.jsxs(e.Fragment,{children:[" ",e.jsx("span",{"data-loc":"client/src/components/guide/PageHeading.tsx:15",children:t})]})]}),e.jsx("p",{"data-loc":"client/src/components/guide/PageHeading.tsx:16",children:o})]}),i&&e.jsx("div",{"data-loc":"client/src/components/guide/PageHeading.tsx:18",className:"page-heading-aside",children:i})]})}function $({label:c,options:m,selected:t,onChange:o,multiple:i=!1}){const[l,d]=r.useState(!1),h=r.useRef(null),g=r.useRef(null),j=r.useId(),x=t.length===0||t.includes("Alle"),u=t.filter(n=>n!=="Alle"),v=x?"Alle":u.length===1?u[0]:`${u[0]} +${u.length-1}`;r.useEffect(()=>{if(!l)return;const n=a=>{h.current?.contains(a.target)||d(!1)},s=a=>{a.key==="Escape"&&(d(!1),g.current?.focus())};return document.addEventListener("mousedown",n),window.addEventListener("keydown",s),()=>{document.removeEventListener("mousedown",n),window.removeEventListener("keydown",s)}},[l]);r.useEffect(()=>{const n=a=>{a.detail!==j&&d(!1)};return window.addEventListener("guide-filter-open",n),()=>window.removeEventListener("guide-filter-open",n)},[j]);function B(){l?d(!1):(window.dispatchEvent(new CustomEvent("guide-filter-open",{detail:j})),d(!0))}function N(n){if(n==="Alle"||!i){o([n]),p();return}const s=t.filter(f=>f!=="Alle"),a=s.includes(n)?s.filter(f=>f!==n):[...s,n];o(a.length>0?a:["Alle"])}function p(){d(!1),g.current?.focus()}return e.jsxs("div",{"data-loc":"client/src/components/guide/FilterMenu.tsx:66",className:"filter-menu","data-filter-kind":filterKind(c),ref:h,children:[e.jsxs("button",{"data-loc":"client/src/components/guide/FilterMenu.tsx:67",ref:g,type:"button",className:"filter-menu-button","data-active":!x,"aria-expanded":l,"aria-controls":l?j:undefined,"aria-label":`${c}: ${x?"Alle":u.join(", ")}`,title:`${c}: ${x?"Alle":u.join(", ")}`,onClick:B,children:[e.jsx("span",{"data-loc":"client/src/components/guide/FilterMenu.tsx:76",className:"filter-menu-icon",children:e.jsx(FilterIcon,{kind:filterKind(c)})}),e.jsx("span",{"data-loc":"client/src/components/guide/FilterMenu.tsx:77",className:"filter-menu-label",children:c}),e.jsx("span",{"data-loc":"client/src/components/guide/FilterMenu.tsx:78",className:"filter-menu-value",children:v}),e.jsx(w,{"data-loc":"client/src/components/guide/FilterMenu.tsx:79",size:16,className:`filter-menu-chevron${l?" is-open":""}`,"aria-hidden":"true"})]}),l&&e.jsxs("div",{"data-loc":"client/src/components/guide/FilterMenu.tsx:82",className:"filter-menu-popover",id:j,role:"group","aria-label":`${c} filtern`,children:[e.jsxs("div",{"data-loc":"client/src/components/guide/FilterMenu.tsx:83",className:"filter-menu-head",children:[e.jsx("span",{"data-loc":"client/src/components/guide/FilterMenu.tsx:84",children:F(`${c} wählen${i?" · Mehrfachauswahl":""}`,M())}),e.jsx("button",{"data-loc":"client/src/components/guide/FilterMenu.tsx:85",type:"button",className:"filter-menu-close",onClick:p,children:F(i?"Fertig":"Schließen",M())})]}),e.jsx("div",{"data-loc":"client/src/components/guide/FilterMenu.tsx:87",className:"filter-menu-options",children:m.map(n=>{const s=n==="Alle"?x:!x&&t.includes(n);return e.jsxs("button",{"data-loc":"client/src/components/guide/FilterMenu.tsx:90",type:"button",className:`filter-menu-option${s?" is-active":""}`,"aria-pressed":s,onClick:()=>N(n),children:[e.jsx("span",{"data-loc":"client/src/components/guide/FilterMenu.tsx:97",children:n}),s&&e.jsx(y,{"data-loc":"client/src/components/guide/FilterMenu.tsx:98",size:14,"aria-hidden":"true"})]},n)})})]})]})}export{$ as F,H as P};

export function filterKind(label) {
  if (/stern|bewertung/i.test(label)) return 'rating';
  if (/preis|budget/i.test(label)) return 'price';
  if (/stadtteil|bezirk|umkreis/i.test(label)) return 'location';
  if (/küche/i.test(label)) return 'food';
  if (/buchungsweg/i.test(label)) return 'booking';
  if (/schwerpunkt|auswahl|kategorie/i.test(label)) return 'category';
  return 'filter';
}

function FilterIcon({kind}) {
  const paths = {
    rating: 'm12 3 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.6l6.3-.9Z',
    price: 'M19 5a8 8 0 1 0 0 14M3 10h12M3 14h10',
    location: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    food: 'M5 3v7M9 3v7M5 7h4M7 10v11M19 21V3c-4 2-5 8 0 9',
    booking: 'M9 5V3h6v2M8 5H5v16h14V5h-3M8 5h8v4H8ZM8 15l3 3 5-6',
    category: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    filter: 'M4 7h16M4 17h16M8 4v6M16 14v6'
  };
  return e.jsx('svg', {
    viewBox: '0 0 24 24', width: 26, height: 26, fill: kind === 'rating' ? '#e4ae32' : 'none',
    stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
    'aria-hidden': true, focusable: false,
    children: e.jsx('path', {d: paths[kind] || paths.filter})
  });
}
