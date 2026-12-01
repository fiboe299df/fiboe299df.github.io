import {r as React, j as jsx, R as restaurants, C as cafes, y as useLocationSearch} from "./index-DAZLcMxk-20261201-r49.js";
import {R as RatingStars} from "./RatingStars-W-Xhp9oB-20261201-r49.js";
import {P as PageHeading} from "./FilterMenu-DYp1c6bu-20261201-r49.js";
import {officialBookings, officialMenus} from "./guide-official-data-20261201-r49.js";
import {menuIndex} from "./guide-menu-index-20261201-r49.js";
const places = [...restaurants, ...cafes];
function ExternalLink({href, children, primary=false}) {
  return jsx.jsx("a",{href,target:href.startsWith("http")?"_blank":undefined,rel:href.startsWith("http")?"noopener noreferrer":undefined,className:primary?"button-primary":"button-secondary",children});
}
export default function OfficialReservations() {
  const query=useLocationSearch();
  const selected=new URLSearchParams(query).get("place") || new URLSearchParams(query).get("cafe") || new URLSearchParams(query).get("restaurant") || "";
  const [search,setSearch]=React.useState("");
  const [kind,setKind]=React.useState("all");
  React.useEffect(()=>{if(selected){setSearch("");setKind("all");requestAnimationFrame(()=>document.getElementById(`book-${selected}`)?.scrollIntoView({block:"center",behavior:"smooth"}));}},[selected]);
  const items=places.filter(place=>(kind==="all" || (kind==="cafes" ? "focus" in place : !("focus" in place))) && `${place.name} ${place.area} ${place.address}`.toLocaleLowerCase("de").includes(search.toLocaleLowerCase("de")));
  return jsx.jsxs(jsx.Fragment,{children:[
    jsx.jsx(PageHeading,{eyebrow:"Offiziell buchen",title:"Dein Tisch.",accent:"Direkt beim Betrieb.",description:"Buchungslinks, Karten mit Preisen und Kontaktwege – ohne Umweg und ohne Scheinreservierung."}),
    jsx.jsxs("section",{className:"official-bookings","aria-label":"Offizielle Buchungs- und Kontaktlinks",children:[
      jsx.jsxs("div",{className:"official-bookings__notice",children:[jsx.jsx("strong",{children:"Tischreservierung oder Eventticket?"}),jsx.jsxs("p",{children:["Restaurants und Cafés buchst du über die unten verlinkten Anbieter. Konzert-, Kultur- und Sporttickets findest du im ",jsx.jsx("a",{href:"/events/",children:"Eventkalender"}),". Verfügbarkeit, Endpreise und Bestätigung kommen ausschließlich vom jeweiligen Anbieter."]})]}),
      jsx.jsxs("div",{className:"official-bookings__filters",children:[
        jsx.jsxs("label",{children:[jsx.jsx("span",{children:"Restaurant oder Café suchen"}),jsx.jsx("input",{type:"search",value:search,onChange:e=>setSearch(e.target.value),placeholder:"Name, Stadtteil oder Adresse …"})]}),
        jsx.jsxs("label",{children:[jsx.jsx("span",{children:"Auswahl"}),jsx.jsx("select",{value:kind,onChange:e=>setKind(e.target.value),children:[jsx.jsx("option",{value:"all",children:"Alle Orte"}),jsx.jsx("option",{value:"restaurants",children:"Restaurants"}),jsx.jsx("option",{value:"cafes",children:"Cafés"})]})]})
      ]}),
      jsx.jsx("p",{className:"official-bookings__count","aria-live":"polite",children:`${items.length} Orte · Links öffnen extern · keine Buchung im Guide`}),
      jsx.jsx("div",{className:"official-bookings__grid",children:items.map(place=>{
        const booking=officialBookings[place.id];
        const menu=(officialMenus[place.id]||menuIndex[place.id])?.links?.[0];
        const phone=place.phone?`tel:${place.phone.replace(/\s+/g,"")}`:null;
        const email=place.email?`mailto:${place.email}`:null;
        return jsx.jsxs("article",{id:`book-${place.id}`,className:`official-booking-card${place.id===selected?" is-selected":""}`,children:[
          jsx.jsxs("div",{className:"official-booking-card__head",children:[jsx.jsx("span",{children:`${"focus" in place?"Café":"Restaurant"} · ${place.area}`}),jsx.jsx("span",{className:"official-booking-card__price",children:place.price||"Preis beim Betrieb prüfen"})]}),
          jsx.jsx("h2",{children:place.name}),
          jsx.jsx("p",{className:"official-booking-card__address",children:place.address}),
          place.rating?jsx.jsx(RatingStars,{...place.rating,size:16}):jsx.jsx("p",{className:"official-booking-card__muted",children:"Keine belastbare Gästebewertung hinterlegt"}),
          jsx.jsx("p",{className:"official-booking-card__note",children:booking?.note || (booking?`Offizieller Buchungsweg über ${booking.provider}.` : place.website?"Kein separates Buchungsformular verifiziert. Reservierungsmöglichkeiten bitte auf der Betriebswebsite oder direkt beim Betrieb prüfen.":"Kein offizielles Online-Buchungssystem verifiziert. Bitte telefonisch erfragen, ob Reservierungen möglich sind.")}),
          jsx.jsxs("div",{className:"official-booking-card__actions",children:[
            booking?jsx.jsx(ExternalLink,{href:booking.url,primary:true,children:"Offiziell reservieren ↗"}):place.website?jsx.jsx(ExternalLink,{href:place.website,primary:true,children:"Betriebswebsite ↗"}):phone?jsx.jsx(ExternalLink,{href:phone,primary:true,children:"Telefonisch anfragen"}):null,
            menu&&jsx.jsx(ExternalLink,{href:menu.url,children:"Karte & Preise ↗"}),
            phone&&booking&&jsx.jsx(ExternalLink,{href:phone,children:"Anrufen"}),
            email&&jsx.jsx(ExternalLink,{href:email,children:"E-Mail"})
          ]}),
          !menu&&jsx.jsx("small",{className:"official-booking-card__muted",children:"Keine aktuelle offizielle Onlinekarte belegt. Preise bitte direkt erfragen."})
        ]},place.id);
      })}),
      items.length===0&&jsx.jsx("p",{role:"status",children:"Keine passenden Orte gefunden. Bitte Suche oder Filter ändern."}),
      jsx.jsx("p",{className:"official-bookings__foot",children:"€-Symbole bezeichnen das Preisniveau, keinen Menüpreis. Konkrete Preise stehen in den Originalkarten oder im Buchungssystem. Die drei ergänzten Google-Werte sind Nutzerangaben vom 01.12.2026, nicht live verifiziert. Michelin-Auszeichnungen sind davon unabhängig. Kontaktlinks versenden keine Anfrage automatisch."})
    ]})
  ]});
}
