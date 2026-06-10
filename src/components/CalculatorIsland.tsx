import { useEffect, useMemo, useState } from 'react';

type Lang = 'uk' | 'ru';
type View = 'config' | 'selector' | 'info' | 'contact';
type SelectorKey = 'mount' | 'product' | 'mesh' | 'profile' | 'color' | 'fixing';
type Status = 'available' | 'selected' | 'conflict' | 'unavailable' | 'unknown';

type Option = {
  value: string;
  label: Record<Lang, string>;
  description?: Record<Lang, string>;
};

type Reason = {
  field: Record<Lang, string>;
  value: string;
  message: Record<Lang, string>;
};

type PricedProduct = {
  label: Record<Lang, string>;
  basePrice: number;
  perM2: number;
  minPrice: number;
  allowedMounts: string[];
  allowedMeshes: string[];
  recommendedFor: string[];
};

type Props = {
  lang: Lang;
  preset: string;
};

const city = { uk: 'Київ', ru: 'Киев' };
const currency = '₴';

const t = {
  uk: {
    title: 'Калькулятор',
    city: 'Київ',
    newItem: 'Нова позиція',
    mount: 'Місце монтажу',
    product: 'Тип сітки',
    mesh: 'Полотно',
    profile: 'Профіль',
    color: 'Колір',
    fixing: 'Кріплення',
    dimensions: 'Розміри, мм',
    width: 'Ширина',
    height: 'Висота',
    qty: 'Кількість',
    measure: 'Замір',
    install: 'Монтаж',
    priceFrom: 'Ціна від',
    price: 'Ціна',
    contactPrice: 'Уточнення',
    submit: 'Перейти до заявки',
    partial: 'Не знаю параметри — прошу зв’язатися',
    addPosition: 'Додати позицію',
    selected: 'Обрано',
    unavailable: 'Недоступно',
    why: 'Чому не підходить?',
    back: 'Назад',
    keepAdvisor: 'Залишити: підбере майстер',
    chooseRecommended: 'Вибрати рекомендоване',
    conflictLead: 'Цей параметр не відповідає вже обраній конфігурації.',
    minWarning: 'Мінімальний розмір для цієї конфігурації',
    contactTitle: 'Заявка на розрахунок',
    name: 'Ім’я',
    phone: 'Телефон або месенджер',
    comment: 'Коментар',
    send: 'Надіслати заявку',
    rodo: 'Згоден на контакт щодо розрахунку.',
  },
  ru: {
    title: 'Калькулятор',
    city: 'Киев',
    newItem: 'Новая позиция',
    mount: 'Место монтажа',
    product: 'Тип сетки',
    mesh: 'Полотно',
    profile: 'Профиль',
    color: 'Цвет',
    fixing: 'Крепление',
    dimensions: 'Размеры, мм',
    width: 'Ширина',
    height: 'Высота',
    qty: 'Количество',
    measure: 'Замер',
    install: 'Монтаж',
    priceFrom: 'Цена от',
    price: 'Цена',
    contactPrice: 'Уточнение',
    submit: 'Перейти к заявке',
    partial: 'Не знаю параметры — прошу связаться',
    addPosition: 'Добавить позицию',
    selected: 'Выбрано',
    unavailable: 'Недоступно',
    why: 'Почему не подходит?',
    back: 'Назад',
    keepAdvisor: 'Оставить: подберёт мастер',
    chooseRecommended: 'Выбрать рекомендованное',
    conflictLead: 'Этот параметр не соответствует уже выбранной конфигурации.',
    minWarning: 'Минимальный размер для этой конфигурации',
    contactTitle: 'Заявка на расчёт',
    name: 'Имя',
    phone: 'Телефон или мессенджер',
    comment: 'Комментарий',
    send: 'Отправить заявку',
    rodo: 'Согласен на контакт по расчёту.',
  },
};

const mounts: Option[] = [
  { value: 'okno', label: { uk: 'Вікно', ru: 'Окно' } },
  { value: 'dveri', label: { uk: 'Двері', ru: 'Двери' } },
  { value: 'rozsuvni-dveri', label: { uk: 'Розсувні двері', ru: 'Раздвижные двери' } },
  { value: 'balkon', label: { uk: 'Балкон', ru: 'Балкон' } },
  { value: 'terasa', label: { uk: 'Тераса', ru: 'Терраса' } },
  { value: 'vent', label: { uk: 'Вентиляція / отвір', ru: 'Вентиляция / проём' } },
  { value: 'object', label: { uk: 'Комерційний об’єкт', ru: 'Коммерческий объект' } },
];

const products: Record<string, PricedProduct> = {
  ramkovi: {
    label: { uk: 'Рамкова', ru: 'Рамочная' },
    basePrice: 450,
    perM2: 950,
    minPrice: 900,
    allowedMounts: ['okno', 'vent'],
    allowedMeshes: ['standard', 'antypyl', 'antymoshka', 'anticat'],
    recommendedFor: ['okno'],
  },
  rulonni: {
    label: { uk: 'Рулонна', ru: 'Рулонная' },
    basePrice: 900,
    perM2: 1300,
    minPrice: 1800,
    allowedMounts: ['okno', 'balkon'],
    allowedMeshes: ['standard', 'antypyl', 'antymoshka'],
    recommendedFor: ['okno'],
  },
  plisovani: {
    label: { uk: 'Плісирована', ru: 'Плиссированная' },
    basePrice: 2200,
    perM2: 1700,
    minPrice: 4200,
    allowedMounts: ['dveri', 'rozsuvni-dveri', 'balkon', 'terasa'],
    allowedMeshes: ['standard', 'antypyl', 'antymoshka', 'anticat'],
    recommendedFor: ['dveri', 'rozsuvni-dveri', 'terasa'],
  },
  rozsuvni: {
    label: { uk: 'Розсувна', ru: 'Раздвижная' },
    basePrice: 2400,
    perM2: 1800,
    minPrice: 4600,
    allowedMounts: ['rozsuvni-dveri', 'terasa'],
    allowedMeshes: ['standard', 'antymoshka', 'anticat'],
    recommendedFor: ['rozsuvni-dveri', 'terasa'],
  },
  dverni: {
    label: { uk: 'Дверна', ru: 'Дверная' },
    basePrice: 1600,
    perM2: 1400,
    minPrice: 3200,
    allowedMounts: ['dveri', 'balkon'],
    allowedMeshes: ['standard', 'antymoshka', 'anticat'],
    recommendedFor: ['dveri', 'balkon'],
  },
  promyslovi: {
    label: { uk: 'Промислова', ru: 'Промышленная' },
    basePrice: 3000,
    perM2: 2100,
    minPrice: 6500,
    allowedMounts: ['object', 'vent'],
    allowedMeshes: ['standard', 'metal'],
    recommendedFor: ['object', 'vent'],
  },
};

const meshes: Record<string, Option & { multiplier: number; allowedMounts: string[] }> = {
  standard: { value: 'standard', label: { uk: 'Стандартне', ru: 'Стандартное' }, description: { uk: 'Базовий захист від комах', ru: 'Базовая защита от насекомых' }, multiplier: 1, allowedMounts: ['okno', 'dveri', 'rozsuvni-dveri', 'balkon', 'terasa', 'vent', 'object'] },
  antypyl: { value: 'antypyl', label: { uk: 'Антипил', ru: 'Антипыль' }, description: { uk: 'Для пилку та дрібного пилу', ru: 'Для пыльцы и мелкой пыли' }, multiplier: 1.22, allowedMounts: ['okno', 'balkon', 'terasa'] },
  antymoshka: { value: 'antymoshka', label: { uk: 'Від мошки', ru: 'От мошки' }, description: { uk: 'Дрібніше вічко', ru: 'Более мелкая ячейка' }, multiplier: 1.18, allowedMounts: ['okno', 'balkon', 'terasa', 'dveri', 'rozsuvni-dveri'] },
  anticat: { value: 'anticat', label: { uk: 'Антикіт', ru: 'Антикошка' }, description: { uk: 'Міцніше полотно', ru: 'Более прочное полотно' }, multiplier: 1.3, allowedMounts: ['okno', 'dveri', 'balkon', 'terasa', 'rozsuvni-dveri'] },
  metal: { value: 'metal', label: { uk: 'Металеве', ru: 'Металлическое' }, description: { uk: 'Для технічних отворів', ru: 'Для технических проёмов' }, multiplier: 1.45, allowedMounts: ['vent', 'object'] },
};

const profiles: Record<string, Option & { multiplier: number; products: string[] }> = {
  standard: { value: 'standard', label: { uk: 'Стандартний', ru: 'Стандартный' }, multiplier: 1, products: ['ramkovi', 'rulonni', 'plisovani', 'rozsuvni', 'dverni'] },
  slim: { value: 'slim', label: { uk: 'Низький / slim', ru: 'Низкий / slim' }, multiplier: 1.06, products: ['ramkovi', 'rulonni'] },
  reinforced: { value: 'reinforced', label: { uk: 'Посилений', ru: 'Усиленный' }, multiplier: 1.14, products: ['plisovani', 'rozsuvni', 'dverni', 'promyslovi'] },
  industrial: { value: 'industrial', label: { uk: 'Промисловий', ru: 'Промышленный' }, multiplier: 1.24, products: ['promyslovi'] },
};

const colors: Record<string, Option & { multiplier: number }> = {
  white: { value: 'white', label: { uk: 'Білий', ru: 'Белый' }, multiplier: 1 },
  brown: { value: 'brown', label: { uk: 'Коричневий', ru: 'Коричневый' }, multiplier: 1.03 },
  anthracite: { value: 'anthracite', label: { uk: 'Антрацит', ru: 'Антрацит' }, multiplier: 1.06 },
  ral: { value: 'ral', label: { uk: 'RAL / інший', ru: 'RAL / другой' }, multiplier: 1.18 },
};

const fixings: Record<string, Option & { multiplier: number; mounts: string[]; products: string[] }> = {
  turn: { value: 'turn', label: { uk: 'Поворотні зачепи', ru: 'Поворотные зацепы' }, multiplier: 1, mounts: ['okno'], products: ['ramkovi'] },
  rails: { value: 'rails', label: { uk: 'Напрямні', ru: 'Направляющие' }, multiplier: 1.08, mounts: ['okno', 'rozsuvni-dveri', 'terasa'], products: ['rulonni', 'plisovani', 'rozsuvni'] },
  magnetic: { value: 'magnetic', label: { uk: 'Магнітне', ru: 'Магнитное' }, multiplier: 1.05, mounts: ['dveri', 'balkon'], products: ['dverni'] },
  screws: { value: 'screws', label: { uk: 'Гвинти / технічне', ru: 'Винты / техническое' }, multiplier: 1.12, mounts: ['vent', 'object'], products: ['ramkovi', 'promyslovi'] },
};

const minimums: Record<string, { width: number; height: number }> = {
  okno: { width: 500, height: 500 },
  dveri: { width: 700, height: 1800 },
  'rozsuvni-dveri': { width: 900, height: 1900 },
  balkon: { width: 700, height: 1800 },
  terasa: { width: 900, height: 1900 },
  vent: { width: 300, height: 300 },
  object: { width: 1000, height: 1000 },
};

const presets: Record<string, Partial<Record<SelectorKey, string>>> = {
  home: { mount: 'okno', product: 'ramkovi', mesh: 'standard' },
  okna: { mount: 'okno', product: 'ramkovi', mesh: 'standard' },
  dveri: { mount: 'dveri', product: 'dverni', mesh: 'standard' },
  balkon: { mount: 'balkon', product: 'dverni', mesh: 'standard' },
  terasa: { mount: 'terasa', product: 'plisovani', mesh: 'standard' },
  ramkovi: { mount: 'okno', product: 'ramkovi', mesh: 'standard' },
  rulonni: { mount: 'okno', product: 'rulonni', mesh: 'standard' },
  plisovani: { mount: 'terasa', product: 'plisovani', mesh: 'standard' },
  rozsuvni: { mount: 'rozsuvni-dveri', product: 'rozsuvni', mesh: 'standard' },
  standard: { mount: 'okno', product: 'ramkovi', mesh: 'standard' },
  antypyl: { mount: 'okno', product: 'ramkovi', mesh: 'antypyl' },
  antymoshka: { mount: 'okno', product: 'ramkovi', mesh: 'antymoshka' },
  anticat: { mount: 'balkon', product: 'dverni', mesh: 'anticat' },
};

function labelOf(lang: Lang, option?: Option) {
  return option?.label[lang] || (lang === 'uk' ? 'Підбере майстер' : 'Подберёт мастер');
}

function area(width: number, height: number) {
  return (width / 1000) * (height / 1000);
}

function formatPrice(value: number) {
  return `${Math.round(value).toLocaleString('uk-UA')} ${currency}`;
}

export default function CalculatorIsland({ lang, preset }: Props) {
  const initial = presets[preset] || presets.home;
  const [panelOpen, setPanelOpen] = useState(false);
  const [view, setView] = useState<View>('config');
  const [activeSelector, setActiveSelector] = useState<SelectorKey>('mount');
  const [info, setInfo] = useState<{ selector: SelectorKey; option: Option; reasons: Reason[] } | null>(null);
  const [mount, setMount] = useState(initial.mount || 'okno');
  const [product, setProduct] = useState(initial.product || 'ramkovi');
  const [mesh, setMesh] = useState(initial.mesh || 'standard');
  const [profile, setProfile] = useState('standard');
  const [color, setColor] = useState('white');
  const [fixing, setFixing] = useState('turn');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [measurement, setMeasurement] = useState(true);
  const [installation, setInstallation] = useState(true);
  const [showComment, setShowComment] = useState(false);
  const copy = t[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('calculator-panel-open', panelOpen);
    return () => document.documentElement.classList.remove('calculator-panel-open');
  }, [panelOpen]);

  useEffect(() => {
    const openButtons = document.querySelectorAll('[data-open-calculator]');
    const open = () => setPanelOpen(true);
    openButtons.forEach((button) => button.addEventListener('click', open));
    return () => openButtons.forEach((button) => button.removeEventListener('click', open));
  }, []);

  const selected = { mount, product, mesh, profile, color, fixing };
  const currentProduct = products[product];
  const currentMinimum = minimums[mount] || minimums.okno;
  const widthNumber = Number(width) || 0;
  const heightNumber = Number(height) || 0;
  const hasSize = widthNumber > 0 && heightNumber > 0;
  const belowMinimum = hasSize && (widthNumber < currentMinimum.width || heightNumber < currentMinimum.height);

  function reasonsFor(selector: SelectorKey, value: string): Reason[] {
    const reasons: Reason[] = [];
    if (!value) return reasons;
    if (selector === 'product') {
      const item = products[value];
      if (mount && item && !item.allowedMounts.includes(mount)) {
        reasons.push({ field: { uk: copy.mount, ru: copy.mount }, value: labelOf(lang, mounts.find((m) => m.value === mount)), message: { uk: 'цей тип сітки не застосовується для обраного місця монтажу', ru: 'этот тип сетки не применяется для выбранного места монтажа' } });
      }
    }
    if (selector === 'mesh') {
      const item = meshes[value];
      if (currentProduct && !currentProduct.allowedMeshes.includes(value)) {
        reasons.push({ field: { uk: copy.product, ru: copy.product }, value: currentProduct.label[lang], message: { uk: 'полотно не передбачене для цього типу сітки', ru: 'полотно не предусмотрено для этого типа сетки' } });
      }
      if (item && mount && !item.allowedMounts.includes(mount)) {
        reasons.push({ field: { uk: copy.mount, ru: copy.mount }, value: labelOf(lang, mounts.find((m) => m.value === mount)), message: { uk: 'полотно не підходить для цього місця монтажу', ru: 'полотно не подходит для этого места монтажа' } });
      }
    }
    if (selector === 'profile') {
      const item = profiles[value];
      if (item && product && !item.products.includes(product)) {
        reasons.push({ field: { uk: copy.product, ru: copy.product }, value: currentProduct?.label[lang] || '', message: { uk: 'профіль не використовується з цим типом сітки', ru: 'профиль не используется с этим типом сетки' } });
      }
    }
    if (selector === 'fixing') {
      const item = fixings[value];
      if (item && mount && !item.mounts.includes(mount)) {
        reasons.push({ field: { uk: copy.mount, ru: copy.mount }, value: labelOf(lang, mounts.find((m) => m.value === mount)), message: { uk: 'кріплення не підходить для цього місця монтажу', ru: 'крепление не подходит для этого места монтажа' } });
      }
      if (item && product && !item.products.includes(product)) {
        reasons.push({ field: { uk: copy.product, ru: copy.product }, value: currentProduct?.label[lang] || '', message: { uk: 'кріплення не використовується з цим типом сітки', ru: 'крепление не используется с этим типом сетки' } });
      }
    }
    return reasons;
  }

  function statusFor(selector: SelectorKey, value: string): Status {
    if (!value) return 'unknown';
    const isSelected = selected[selector] === value;
    const reasons = reasonsFor(selector, value);
    if (reasons.length && isSelected) return 'conflict';
    if (reasons.length) return 'unavailable';
    return isSelected ? 'selected' : 'available';
  }

  const conflicts = (['product', 'mesh', 'profile', 'fixing'] as SelectorKey[]).flatMap((key) => reasonsFor(key, selected[key]).map((reason) => ({ key, reason })));
  const quantityNumber = Math.max(1, Number(quantity) || 1);
  const priceWidth = hasSize && !belowMinimum ? widthNumber : currentMinimum.width;
  const priceHeight = hasSize && !belowMinimum ? heightNumber : currentMinimum.height;
  const baseProductPrice = currentProduct
    ? Math.max(currentProduct.minPrice, currentProduct.basePrice + area(priceWidth, priceHeight) * currentProduct.perM2) *
      (meshes[mesh]?.multiplier || 1) *
      (profiles[profile]?.multiplier || 1) *
      (colors[color]?.multiplier || 1) *
      (fixings[fixing]?.multiplier || 1) *
      quantityNumber
    : 0;
  const servicePrice = (measurement ? 500 : 0) + (installation ? Math.max(700, area(priceWidth, priceHeight) * 350) : 0);
  const total = baseProductPrice + servicePrice;
  const priceCaption = conflicts.length ? copy.contactPrice : hasSize && !belowMinimum ? copy.price : copy.priceFrom;
  const priceLabel = conflicts.length ? (total ? `${copy.priceFrom.toLowerCase()} ${formatPrice(total)}` : copy.contactPrice) : `${hasSize && !belowMinimum ? '' : lang === 'uk' ? 'від ' : 'от '}${formatPrice(total)}`;

  const selectorOptions: Record<SelectorKey, Option[]> = {
    mount: mounts,
    product: Object.entries(products).map(([value, item]) => ({ value, label: item.label })),
    mesh: Object.values(meshes),
    profile: Object.values(profiles),
    color: Object.values(colors),
    fixing: Object.values(fixings),
  };

  const selectorTitles: Record<SelectorKey, string> = {
    mount: copy.mount,
    product: copy.product,
    mesh: copy.mesh,
    profile: copy.profile,
    color: copy.color,
    fixing: copy.fixing,
  };

  function optionLabel(selector: SelectorKey, value: string) {
    return labelOf(lang, selectorOptions[selector].find((item) => item.value === value));
  }

  function openSelector(selector: SelectorKey) {
    setActiveSelector(selector);
    setView('selector');
  }

  function chooseOption(option: Option) {
    const status = statusFor(activeSelector, option.value);
    const reasons = reasonsFor(activeSelector, option.value);
    if (status === 'unavailable' || status === 'conflict') {
      setInfo({ selector: activeSelector, option, reasons });
      setView('info');
      return;
    }
    if (activeSelector === 'mount') setMount(option.value);
    if (activeSelector === 'product') setProduct(option.value);
    if (activeSelector === 'mesh') setMesh(option.value);
    if (activeSelector === 'profile') setProfile(option.value);
    if (activeSelector === 'color') setColor(option.value);
    if (activeSelector === 'fixing') setFixing(option.value);
    setView('config');
  }

  function setAdvisorChoice() {
    if (!info) return;
    if (info.selector === 'product') setProduct('');
    if (info.selector === 'mesh') setMesh('');
    if (info.selector === 'profile') setProfile('');
    if (info.selector === 'fixing') setFixing('');
    setView('config');
  }

  function chooseRecommended() {
    const recommended = Object.entries(products).find(([, item]) => item.recommendedFor.includes(mount));
    if (recommended) setProduct(recommended[0]);
    setView('config');
  }

  function stateRow(selector: SelectorKey) {
    const value = selected[selector];
    const status = statusFor(selector, value);
    const reasons = reasonsFor(selector, value);
    return (
      <button type="button" className={`state-row is-${status}`} onClick={() => (status === 'conflict' ? (setInfo({ selector, option: selectorOptions[selector].find((item) => item.value === value) || { value, label: { uk: value, ru: value } }, reasons }), setView('info')) : openSelector(selector))}>
        <span>
          <strong>{selectorTitles[selector]}</strong>
          {status === 'conflict' && <small>{lang === 'uk' ? 'Не підходить до обраної конфігурації' : 'Не подходит к выбранной конфигурации'}</small>}
        </span>
        <b>{value ? optionLabel(selector, value) : lang === 'uk' ? 'Підбере майстер' : 'Подберёт мастер'}</b>
      </button>
    );
  }

  return (
    <div className={`calculator-entry ${panelOpen ? 'is-open' : ''}`}>
      <button type="button" className="calculator-launcher" onClick={() => setPanelOpen(true)}>
        <span><strong>{copy.title}</strong><small>{city[lang]} · {priceLabel}</small></span>
        <span aria-hidden="true">↑</span>
      </button>
      <button type="button" className="calculator-backdrop" aria-label={copy.back} onClick={() => setPanelOpen(false)} />
      <section className="calculator-shell">
        <header className="calculator-header">
          <div><strong>{copy.title}</strong><small>{city[lang]} · {copy.newItem}</small></div>
          <button type="button" className="calculator-close" onClick={() => setPanelOpen(false)}>×</button>
        </header>

        <div className="calculator-body">
          {view === 'config' && (
            <>
              <div className="state-list">
                {stateRow('mount')}
                {stateRow('product')}
                {stateRow('mesh')}
                {stateRow('profile')}
                {stateRow('color')}
                {stateRow('fixing')}
              </div>

              <section className="measure-card">
                <strong>{copy.dimensions}</strong>
                <div className="measure-grid">
                  <label>{copy.width}<input inputMode="numeric" value={width} onChange={(event) => setWidth(event.target.value.replace(/\D/g, ''))} placeholder="1200" /></label>
                  <label>{copy.height}<input inputMode="numeric" value={height} onChange={(event) => setHeight(event.target.value.replace(/\D/g, ''))} placeholder="1400" /></label>
                  <label>{copy.qty}<input inputMode="numeric" value={quantity} onChange={(event) => setQuantity(event.target.value.replace(/\D/g, '') || '1')} /></label>
                </div>
                {belowMinimum && <p className="warning">{copy.minWarning}: {currentMinimum.width}×{currentMinimum.height} мм.</p>}
                {conflicts.length > 0 && <p className="warning">{lang === 'uk' ? 'Є параметри, які треба уточнити. Натисніть на підсвічений рядок.' : 'Есть параметры, которые нужно уточнить. Нажмите на подсвеченную строку.'}</p>}
              </section>

              <section className="service-card">
                <label className="toggle-row"><input type="checkbox" checked={measurement} onChange={(event) => setMeasurement(event.target.checked)} /><span>{copy.measure}<small>+500 {currency}</small></span></label>
                <label className="toggle-row"><input type="checkbox" checked={installation} onChange={(event) => setInstallation(event.target.checked)} /><span>{copy.install}<small>{lang === 'uk' ? 'від' : 'от'} 700 {currency}</small></span></label>
              </section>
            </>
          )}

          {view === 'selector' && (
            <section className="selector-screen">
              <button type="button" className="back-link" onClick={() => setView('config')}>←</button>
              <h2>{selectorTitles[activeSelector]}</h2>
              <div className="selector-list">
                {selectorOptions[activeSelector].map((option) => {
                  const status = statusFor(activeSelector, option.value);
                  const reasons = reasonsFor(activeSelector, option.value);
                  return (
                    <button key={option.value} type="button" className={`selector-option is-${status}`} onClick={() => chooseOption(option)}>
                      <span><strong>{option.label[lang]}</strong>{option.description && <small>{option.description[lang]}</small>}{reasons[0] && <small>{copy.why}</small>}</span>
                      <b>{status === 'selected' ? '✓' : status === 'unavailable' ? 'i' : '›'}</b>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {view === 'info' && info && (
            <section className="info-screen">
              <button type="button" className="back-link" onClick={() => setView('selector')}>←</button>
              <h2>{copy.why}</h2>
              <p>{copy.conflictLead}</p>
              <div className="reason-list">
                {info.reasons.map((reason, index) => (
                  <div className="reason-card" key={`${reason.value}-${index}`}>
                    <strong>{reason.field[lang]}: {reason.value}</strong>
                    <span>{reason.message[lang]}</span>
                  </div>
                ))}
              </div>
              <button type="button" className="button" onClick={chooseRecommended}>{copy.chooseRecommended}</button>
              <button type="button" className="button secondary" onClick={setAdvisorChoice}>{copy.keepAdvisor}</button>
            </section>
          )}

          {view === 'contact' && (
            <form className="contact-screen" method="post">
              <button type="button" className="back-link" onClick={() => setView('config')}>←</button>
              <h2>{copy.contactTitle}</h2>
              <input type="hidden" name="city" value={city[lang]} />
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="configuration" value={JSON.stringify({ mount, product, mesh, profile, color, fixing, width, height, quantity, measurement, installation, priceLabel })} />
              <label>{copy.name}<input name="name" autoComplete="given-name" /></label>
              <label>{copy.phone}<input name="contact" required /></label>
              <button type="button" className="soft-link" onClick={() => setShowComment((value) => !value)}>{lang === 'uk' ? '+ Додати коментар або фото' : '+ Добавить комментарий или фото'}</button>
              {showComment && <label>{copy.comment}<textarea name="comment" /></label>}
              {showComment && <input name="photo" type="file" accept="image/*" />}
              <label className="rodo-row"><input type="checkbox" required /> <span>{copy.rodo}</span></label>
              <button className="button" type="submit">{copy.send}</button>
            </form>
          )}
        </div>

        <footer className="calculator-footer">
          <span><small>{priceCaption}</small><strong>{priceLabel}</strong></span>
          <button type="button" className="button" onClick={() => setView('contact')}>{copy.submit}</button>
          <button type="button" className="soft-link" onClick={() => setView('contact')}>{copy.partial}</button>
        </footer>
      </section>
    </div>
  );
}
