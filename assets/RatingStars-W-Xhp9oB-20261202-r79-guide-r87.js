import { c as createIcon, g as language, i as locale, j as jsx, t as translate } from "./core-DAZLcMxk-20261202-r83-guide-r87.js";
import { ratingProvenance } from "./guide-official-data-20261201-r65-guide-r87.js";
const Star = createIcon("Star", [["polygon", {points:"12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2",key:"star"}]]);
function RatingStars({score, count, size=16, scoreSize, countLabel=false, className=""}) {
  if (!Number.isFinite(score)) return null;
  const value = Math.max(0, Math.min(5, score));
  const lang = language();
  const label = value.toLocaleString(locale());
  const reviews = count && count > 0 ? count.toLocaleString(locale()) : "";
  const provenance = ratingProvenance(score, count);
  const origin = provenance ? "Google · Nutzerangabe · 01.12.2026" : "Guide-Auswahl · 30.11.2026";
  const note = provenance ? `${origin}. Nicht live verifiziert. ${provenance.note}` : "Bewertung aus der kuratierten Guide-Auswahl, keine live abgerufene Google-Bewertung.";
  return jsx.jsxs("span", {
    className: `rating-with-origin${className ? ` ${className}` : ""}`,
    title: note,
    children: [
      jsx.jsxs("span", {
        className: "rating-stars",
        style: {"--rating-star-size":`${size}px`,"--rating-score-size":`${scoreSize ?? Math.max(12,size-2)}px`},
        role:"img", "aria-label":`${label} / 5${reviews ? ` · ${reviews} ${translate("Bewertungen",lang)}` : ""}. ${note}`,
        children: [
          jsx.jsx("span", {className:"rating-stars-icons","aria-hidden":"true",children:[0,1,2,3,4].map(index => jsx.jsxs("span",{className:"rating-star",style:{"--star-fill":`${Math.max(0,Math.min(1,value-index))*100}%`},children:[jsx.jsx(Star,{className:"rating-star-base",strokeWidth:1.7}),jsx.jsx(Star,{className:"rating-star-fill",strokeWidth:1.7})]},index))}),
          jsx.jsx("strong",{className:"rating-score",children:label}),
          reviews && jsx.jsx("span",{className:"rating-count",children:countLabel ? `${reviews} ${translate("Bewertungen",lang)}` : `(${reviews})`})
        ]
      }),
      jsx.jsx("small", {className:"rating-origin",children:origin})
    ]
  });
}
export { RatingStars as R };
