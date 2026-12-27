function mountSite(root=document) {
if(root.dataset?.siteMounted)return;
if(root.dataset)root.dataset.siteMounted='true';
const estimate = root.querySelector('#estimate');
if (estimate&&!estimate.dataset.utilityMounted) {
  estimate.dataset.utilityMounted='true';
  const form = estimate.closest('form');
  const output = estimate.querySelector('output');
  const rates = JSON.parse(estimate.dataset.rates);
  const exchange = Number(estimate.dataset.exchange);
  const {area,service} = form.elements;
  const hint = output.textContent;
  const format = currency => new Intl.NumberFormat('ar-EG', {style:'currency',currency,maximumFractionDigits:0});
  const egp = format('EGP');
  const usd = format('USD');
  const update = () => {
    const size = area.valueAsNumber;
    const price = size * rates[service.value];
    let result = hint;
    if (area.value || area.validity.badInput) {
      result = area.validity.valid && Number.isFinite(price) && exchange>0
        ? egp.format(price) + ' ≈ ' + usd.format(price / exchange)
        : 'أدخل مساحة صالحة بالمتر المربع.';
    }
    if (output.textContent !== result) output.textContent = result;
  };
  area.addEventListener('input',update);
  service.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();
}

const propertyTools = root.querySelector('[data-property-tools]');
if (propertyTools&&!propertyTools.dataset.utilityMounted) {
  propertyTools.dataset.utilityMounted='true';
  const buttons = [...propertyTools.querySelectorAll('[data-property-filter]')];
  const links = [...root.querySelectorAll('#property-options [data-property-group]')];
  const output = propertyTools.querySelector('[data-property-count]');
  const number = new Intl.NumberFormat('ar-EG');
  function selectPropertyGroup(selected) {
    const group = selected.dataset.propertyFilter;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button===selected));
    let visible = 0;
    for (const link of links) {
      link.hidden = group!=='all' && link.dataset.propertyGroup!==group;
      if (!link.hidden) visible++;
    }
    output.textContent = 'عدد أنواع العقارات المعروضة '+number.format(visible);
  }
  for (const button of buttons) button.addEventListener('click', () => selectPropertyGroup(button));
  selectPropertyGroup(buttons[0]);
  propertyTools.hidden = false;
}


}
window.LyraMountSite=mountSite;
mountSite();
