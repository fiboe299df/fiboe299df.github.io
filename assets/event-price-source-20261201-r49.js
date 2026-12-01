/* Conservative price extraction: never treat side offers or conditional admission as generally free. */
const UNKNOWN = {price:"Preis beim Veranstalter",isFree:false};
const MONEY = /\d+(?:[.,]\d{1,2})?\s*(?:€|EUR\b|Euro\b)/i;
export function parseAdmissionText(value) {
  const text=String(value||"").replace(/\s+/g," ").trim();
  if (!text) return {...UNKNOWN};
  const free=text.match(/(?:der\s+)?Eintritt\s*(?:ist\s+)?(?:[:–-]\s*)?(?:frei|kostenlos|kostenfrei)\b|freier\s+Eintritt\b|(?:general\s+)?admission\s*(?:is\s+)?free\b|free\s+entry\b/i);
  if (free) {
    const before=text.slice(Math.max(0,free.index-100),free.index);
    const after=text.slice(free.index+free[0].length);
    const restrictedBefore=/\b(?:kein\w*|nicht|nie|nur|ausschließlich|ermäßigt|Kinder|Jugendliche|Mitglieder|Begleitperson|unter\s+\d+)\b[^.!?;]{0,80}$/i.test(before);
    const restrictedAfter=/^[\s,;:()[\]–-]*(?:für(?!\s+alle\b)|nur|bis|ab|unter|ausschließlich|bei|wenn|mit|nach|vor|solange|ausgenommen)\b/i.test(after);
    // A conflicting amount anywhere makes the unstructured fallback ambiguous.
    // Explicit admission fields are handled separately below.
    if (!restrictedBefore && !restrictedAfter && !MONEY.test(text)) return {price:"Eintritt frei",isFree:true};
  }
  const labelled=text.match(/(?:Eintritt(?:spreis)?|Ticket(?:preis|s)?|Kartenpreis)\s*[:–-]?\s*((?:ab\s*)?\d+(?:[.,]\d{1,2})?(?:\s*(?:€|EUR|Euro))?(?:\s*(?:–|-|bis)\s*\d+(?:[.,]\d{1,2})?)?\s*(?:€|EUR\b|Euro\b)(?:\s*(?:zzgl\.?|inkl\.?|zuzüglich)\s*[^.!?]{0,70})?)/i);
  if (!labelled) return {...UNKNOWN};
  const price=labelled[1].trim();
  return {price,isFree:/^0(?:[.,]00)?\s*(?:€|EUR|Euro)$/i.test(price)};
}
export function officialEventPrice(article) {
  const price=article?.querySelector('[itemprop="price"], [data-admission-price], .-IMXEVNT-price, .-IMXEVNT-listElement__price');
  if (price) {
    const value=(price.getAttribute('content')||price.getAttribute('data-admission-price')||price.textContent||'').replace(/\s+/g,' ').trim();
    if (MONEY.test(value)) return {price:value,isFree:/^0(?:[.,]00)?\s*(?:€|EUR|Euro)$/i.test(value)};
    if (/^\d+(?:[.,]\d{1,2})?$/.test(value) && article.querySelector('[itemprop="priceCurrency"][content="EUR"]')) return {price:`${value} €`,isFree:Number(value.replace(',','.'))===0};
  }
  return parseAdmissionText(article?.textContent);
}
